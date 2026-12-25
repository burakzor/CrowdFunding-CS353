-- Apply after 01_settlement_and_suspension.sql. Refuse inconsistent legacy rows
-- instead of modifying financial history or removing associations.
BEGIN;

LOCK TABLE Campaign, Pledge, Payout, TeamMember, Category, RewardItem, PhysicalItem,
           DigitalItem, Wallet, Shipment, StretchGoal, RewardTier, Ships
    IN SHARE ROW EXCLUSIVE MODE;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM Category child JOIN Category parent
               ON parent.category_id = child.parent_category_id
               WHERE parent.parent_category_id IS NOT NULL) THEN
        RAISE EXCEPTION 'Existing categories contain a cycle or a third level';
    END IF;
    IF EXISTS (SELECT 1 FROM PhysicalItem JOIN DigitalItem USING (item_id)) THEN
        RAISE EXCEPTION 'Existing item has both physical and digital details';
    END IF;
    IF EXISTS (SELECT 1 FROM Pledge p JOIN Campaign c USING (campaign_id)
               LEFT JOIN TeamMember t ON t.campaign_id = p.campaign_id AND t.member_id = p.backer_id
               WHERE p.backer_id = c.creator_id OR t.member_id IS NOT NULL) THEN
        RAISE EXCEPTION 'Existing campaign owner or team member has a pledge';
    END IF;
    IF EXISTS (SELECT 1 FROM Payout po JOIN Campaign c USING (campaign_id)
               LEFT JOIN Pledge p USING (campaign_id)
               GROUP BY po.campaign_id, po.gross_amount, c.status
               HAVING c.status <> 'SUCCESSFUL' OR COUNT(*) FILTER (WHERE p.status = 'HELD') > 0
                  OR po.gross_amount <> COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'CAPTURED'), 0)) THEN
        RAISE EXCEPTION 'Existing payout does not match successful campaign captures';
    END IF;
END;
$$;

ALTER TABLE Campaign DROP CONSTRAINT IF EXISTS chk_campaign_finite;
ALTER TABLE Campaign ADD CONSTRAINT chk_campaign_finite
    CHECK (funding_goal < 'Infinity'::NUMERIC);

ALTER TABLE StretchGoal DROP CONSTRAINT IF EXISTS chk_stretchgoal_finite;
ALTER TABLE StretchGoal ADD CONSTRAINT chk_stretchgoal_finite
    CHECK (target_amount < 'Infinity'::NUMERIC);

ALTER TABLE RewardTier DROP CONSTRAINT IF EXISTS chk_rewardtier_finite;
ALTER TABLE RewardTier ADD CONSTRAINT chk_rewardtier_finite
    CHECK (min_amount < 'Infinity'::NUMERIC);

ALTER TABLE PhysicalItem DROP CONSTRAINT IF EXISTS chk_physicalitem_finite;
ALTER TABLE PhysicalItem ADD CONSTRAINT chk_physicalitem_finite
    CHECK (weight < 'Infinity'::NUMERIC);

ALTER TABLE Ships DROP CONSTRAINT IF EXISTS chk_ships_finite;
ALTER TABLE Ships ADD CONSTRAINT chk_ships_finite
    CHECK (cost < 'Infinity'::NUMERIC);

ALTER TABLE Pledge DROP CONSTRAINT IF EXISTS chk_pledge_finite;
ALTER TABLE Pledge ADD CONSTRAINT chk_pledge_finite
    CHECK (amount < 'Infinity'::NUMERIC);

ALTER TABLE Payout DROP CONSTRAINT IF EXISTS chk_payout_finite;
ALTER TABLE Payout ADD CONSTRAINT chk_payout_finite
    CHECK (gross_amount < 'Infinity'::NUMERIC AND platform_fee < 'Infinity'::NUMERIC);

ALTER TABLE Wallet DROP CONSTRAINT IF EXISTS chk_wallet_finite;
ALTER TABLE Wallet ADD CONSTRAINT chk_wallet_finite
    CHECK (balance < 'Infinity'::NUMERIC AND held_balance < 'Infinity'::NUMERIC);

ALTER TABLE Shipment DROP CONSTRAINT IF EXISTS chk_delivery_chronology;
ALTER TABLE Shipment ADD CONSTRAINT chk_delivery_chronology
    CHECK (delivered_at IS NULL OR (delivered_at AT TIME ZONE 'UTC')::DATE >= ship_date);

-- The triggers raise with ERRCODE 'check_violation' (SQLSTATE 23514), so the
-- backend reports them as a 409 conflict instead of a 500 server error.

-- T1. Pledge eligibility: the campaign is live, and the backer is not its
-- owner or a team member.
CREATE OR REPLACE FUNCTION check_pledge_eligibility() RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Campaign
                   WHERE campaign_id = NEW.campaign_id
                     AND status = 'LIVE'
                     AND deadline > CURRENT_TIMESTAMP FOR NO KEY UPDATE) THEN
        RAISE EXCEPTION 'Campaign % is not live', NEW.campaign_id
            USING ERRCODE = 'check_violation';
    END IF;
    IF EXISTS (SELECT 1 FROM Campaign
               WHERE campaign_id = NEW.campaign_id
                 AND creator_id = NEW.backer_id)
       OR EXISTS (SELECT 1 FROM TeamMember
                  WHERE campaign_id = NEW.campaign_id
                    AND member_id = NEW.backer_id) THEN
        RAISE EXCEPTION
            'The owner or a team member cannot back their own campaign'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- T4. Serialize both ways of joining a campaign on the same row as T1.
CREATE OR REPLACE FUNCTION check_team_membership() RETURNS TRIGGER AS $$
BEGIN
    PERFORM 1 FROM Campaign WHERE campaign_id = NEW.campaign_id FOR NO KEY UPDATE;
    IF EXISTS (SELECT 1 FROM Pledge
               WHERE campaign_id = NEW.campaign_id AND backer_id = NEW.member_id) THEN
        RAISE EXCEPTION 'A backer cannot join the team of campaign %', NEW.campaign_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_team_membership
    BEFORE INSERT OR UPDATE OF campaign_id, member_id ON TeamMember
    FOR EACH ROW EXECUTE FUNCTION check_team_membership();

-- T5. Both keys identify the wallet hold, referral and fulfillment records.
CREATE OR REPLACE FUNCTION keep_pledge_identity() RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'The campaign and backer of a pledge cannot change'
        USING ERRCODE = 'check_violation';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_pledge_identity
    BEFORE UPDATE OF campaign_id, backer_id ON Pledge
    FOR EACH ROW WHEN (OLD.campaign_id IS DISTINCT FROM NEW.campaign_id
                       OR OLD.backer_id IS DISTINCT FROM NEW.backer_id)
    EXECUTE FUNCTION keep_pledge_identity();

-- T6. Check the final hierarchy, including rows in the same multi-row statement.
CREATE OR REPLACE FUNCTION check_category_depth() RETURNS TRIGGER AS $$
BEGIN
    PERFORM 1 FROM Category WHERE category_id = NEW.parent_category_id FOR SHARE;
    IF EXISTS (SELECT 1 FROM Category
               WHERE category_id = NEW.parent_category_id AND parent_category_id IS NOT NULL)
       OR EXISTS (SELECT 1 FROM Category WHERE parent_category_id = NEW.category_id) THEN
        RAISE EXCEPTION 'Category % would create a cycle or a third level', NEW.category_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_category_depth
    AFTER INSERT OR UPDATE OF parent_category_id ON Category
    FOR EACH ROW WHEN (NEW.parent_category_id IS NOT NULL)
    EXECUTE FUNCTION check_category_depth();

-- T7. An item can change subtype by removing its old details first.
CREATE OR REPLACE FUNCTION check_item_subtype() RETURNS TRIGGER AS $$
BEGIN
    PERFORM 1 FROM RewardItem WHERE item_id = NEW.item_id FOR NO KEY UPDATE;
    IF EXISTS (SELECT 1 FROM PhysicalItem JOIN DigitalItem USING (item_id)
               WHERE item_id = NEW.item_id) THEN
        RAISE EXCEPTION 'Reward item % cannot be both physical and digital', NEW.item_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_physical_subtype
    AFTER INSERT OR UPDATE OF item_id ON PhysicalItem
    FOR EACH ROW EXECUTE FUNCTION check_item_subtype();

CREATE OR REPLACE TRIGGER trg_digital_subtype
    AFTER INSERT OR UPDATE OF item_id ON DigitalItem
    FOR EACH ROW EXECUTE FUNCTION check_item_subtype();

-- T8. Settlement records the payout before it changes HELD pledges to CAPTURED.
CREATE OR REPLACE FUNCTION check_payout_campaign() RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Campaign
                   WHERE campaign_id = NEW.campaign_id AND status = 'SUCCESSFUL'
                   FOR NO KEY UPDATE) THEN
        RAISE EXCEPTION 'Campaign % must be successful before payout', NEW.campaign_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_payout_campaign
    BEFORE INSERT OR UPDATE ON Payout
    FOR EACH ROW EXECUTE FUNCTION check_payout_campaign();

-- Check the captured total at commit, once per payout rather than once per new capture.
CREATE OR REPLACE FUNCTION check_paid_total() RETURNS TRIGGER AS $$
DECLARE
    target_id INT;
BEGIN
    target_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.campaign_id ELSE NEW.campaign_id END;
    IF EXISTS (
        SELECT 1 FROM Payout po JOIN Campaign c USING (campaign_id)
        WHERE po.campaign_id = target_id
          AND (c.status <> 'SUCCESSFUL'
               OR po.gross_amount <> COALESCE((
                   SELECT SUM(p.amount) FROM Pledge p
                   WHERE p.campaign_id = target_id AND p.status = 'CAPTURED'
               ), 0)
               OR EXISTS (SELECT 1 FROM Pledge p
                          WHERE p.campaign_id = target_id AND p.status = 'HELD'))
    ) THEN
        RAISE EXCEPTION 'Payout for campaign % must match its completed captures', target_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_paid_total ON Payout;
DROP TRIGGER IF EXISTS trg_paid_pledge ON Pledge;
DROP TRIGGER IF EXISTS trg_paid_campaign ON Campaign;

CREATE CONSTRAINT TRIGGER trg_paid_total
    AFTER INSERT OR UPDATE ON Payout DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_paid_total();

CREATE CONSTRAINT TRIGGER trg_paid_campaign
    AFTER UPDATE OF status ON Campaign DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW WHEN (OLD.status = 'SUCCESSFUL' AND NEW.status <> OLD.status)
    EXECUTE FUNCTION check_paid_total();

CREATE CONSTRAINT TRIGGER trg_paid_pledge
    AFTER UPDATE OF amount, status OR DELETE ON Pledge DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW WHEN (OLD.status <> 'HELD')
    EXECUTE FUNCTION check_paid_total();

COMMIT;
