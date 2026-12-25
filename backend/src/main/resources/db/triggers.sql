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

CREATE TRIGGER trg_pledge_eligibility
    BEFORE INSERT ON Pledge
    FOR EACH ROW EXECUTE FUNCTION check_pledge_eligibility();

-- T2. Notify the followers of the creator when a campaign goes live.
CREATE FUNCTION notify_followers_on_launch() RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO Notification (member_id, campaign_id, type, message)
    SELECT f.backer_id, NEW.campaign_id, 'NEW_CAMPAIGN',
           u.user_name || ' launched a new campaign: ' || NEW.title
    FROM Follows f
    INNER JOIN Users u ON u.user_id = NEW.creator_id
    WHERE f.creator_id = NEW.creator_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_notify_followers_on_launch
    AFTER UPDATE OF status ON Campaign
    FOR EACH ROW
    WHEN (OLD.status = 'PENDING_REVIEW' AND NEW.status = 'LIVE')
    EXECUTE FUNCTION notify_followers_on_launch();

-- T3. The funding goal and deadline are fixed after launch.
CREATE FUNCTION keep_core_targets() RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IN ('LIVE', 'SUCCESSFUL', 'FAILED', 'SUSPENDED')
       AND (NEW.funding_goal IS DISTINCT FROM OLD.funding_goal
            OR NEW.deadline IS DISTINCT FROM OLD.deadline) THEN
        RAISE EXCEPTION
            'Campaign %: goal and deadline cannot change after launch',
            OLD.campaign_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_keep_core_targets
    BEFORE UPDATE OF funding_goal, deadline ON Campaign
    FOR EACH ROW EXECUTE FUNCTION keep_core_targets();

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
