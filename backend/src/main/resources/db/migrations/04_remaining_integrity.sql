-- Existing installations only. Apply after 03_answers_key_and_pledge_terms.sql.
-- The triggers check new writes. Older low stretch goals (the old sample data has one),
-- referrals by a team member, nested replies and late answers stay as they are.
-- Settlement already skips those referrals.
BEGIN;

LOCK TABLE Users, Admin, Member, Campaign, StretchGoal, RewardTier, RewardItem, PhysicalItem,
           DigitalItem, Includes, Pledge
    IN SHARE ROW EXCLUSIVE MODE;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM Users u
               WHERE EXISTS (SELECT 1 FROM Admin a WHERE a.user_id = u.user_id)
                     = EXISTS (SELECT 1 FROM Member m WHERE m.user_id = u.user_id)) THEN
        RAISE EXCEPTION 'Existing user is not exactly one of admin and member';
    END IF;
    IF EXISTS (SELECT 1 FROM RewardItem r
               WHERE NOT EXISTS (SELECT 1 FROM PhysicalItem p WHERE p.item_id = r.item_id)
                 AND NOT EXISTS (SELECT 1 FROM DigitalItem d WHERE d.item_id = r.item_id)) THEN
        RAISE EXCEPTION 'Existing reward item is neither physical nor digital';
    END IF;
    IF EXISTS (SELECT 1 FROM RewardTier t
               WHERE t.quantity_limit < (SELECT COUNT(*) FROM Pledge p
                                         WHERE p.campaign_id = t.campaign_id AND p.tier_no = t.tier_no
                                           AND p.status IN ('HELD', 'CAPTURED'))) THEN
        RAISE EXCEPTION 'Existing tier has more pledges than its limit';
    END IF;
END;
$$;

-- item_id determines campaign_id, so campaign_id is not part of the key.
ALTER TABLE Includes DROP CONSTRAINT IF EXISTS includes_pkey;
ALTER TABLE Includes ADD CONSTRAINT includes_pkey PRIMARY KEY (item_id, tier_no);
DROP INDEX IF EXISTS idx_includes_item;
CREATE INDEX IF NOT EXISTS idx_includes_tier ON Includes (campaign_id, tier_no);

-- T10. User specialization (total, disjoint): every user is either an admin or
-- a member. Checked at commit, because the subtype row comes after the Users row.
CREATE OR REPLACE FUNCTION check_user_subtype() RETURNS TRIGGER AS $$
BEGIN
    PERFORM 1 FROM Users WHERE user_id IN (OLD.user_id, NEW.user_id) FOR NO KEY UPDATE;
    IF EXISTS (SELECT 1 FROM Users u
               WHERE u.user_id IN (OLD.user_id, NEW.user_id)
                 AND EXISTS (SELECT 1 FROM Admin a WHERE a.user_id = u.user_id)
                     = EXISTS (SELECT 1 FROM Member m WHERE m.user_id = u.user_id)) THEN
        RAISE EXCEPTION 'A user must be either an admin or a member'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_user_subtype ON Users;
DROP TRIGGER IF EXISTS trg_admin_subtype ON Admin;
DROP TRIGGER IF EXISTS trg_member_subtype ON Member;
DROP TRIGGER IF EXISTS trg_item_has_subtype ON RewardItem;
DROP TRIGGER IF EXISTS trg_physical_removed ON PhysicalItem;
DROP TRIGGER IF EXISTS trg_digital_removed ON DigitalItem;

CREATE CONSTRAINT TRIGGER trg_user_subtype
    AFTER INSERT ON Users DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_user_subtype();

CREATE CONSTRAINT TRIGGER trg_admin_subtype
    AFTER INSERT OR UPDATE OR DELETE ON Admin DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_user_subtype();

CREATE CONSTRAINT TRIGGER trg_member_subtype
    AFTER INSERT OR UPDATE OR DELETE ON Member DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_user_subtype();

-- T11. Item specialization (total): every reward item is physical or digital.
-- T7 already keeps the two apart. Checked at commit, like T10.
CREATE OR REPLACE FUNCTION check_item_has_subtype() RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM RewardItem r
               WHERE r.item_id IN (OLD.item_id, NEW.item_id)
                 AND NOT EXISTS (SELECT 1 FROM PhysicalItem p WHERE p.item_id = r.item_id)
                 AND NOT EXISTS (SELECT 1 FROM DigitalItem d WHERE d.item_id = r.item_id)) THEN
        RAISE EXCEPTION 'A reward item must be physical or digital'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER trg_item_has_subtype
    AFTER INSERT ON RewardItem DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_item_has_subtype();

CREATE CONSTRAINT TRIGGER trg_physical_removed
    AFTER UPDATE OF item_id OR DELETE ON PhysicalItem DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_item_has_subtype();

CREATE CONSTRAINT TRIGGER trg_digital_removed
    AFTER UPDATE OF item_id OR DELETE ON DigitalItem DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_item_has_subtype();

-- T12. Campaign life cycle. SUCCESSFUL, FAILED and SUSPENDED are final.
CREATE OR REPLACE FUNCTION check_campaign_transition() RETURNS TRIGGER AS $$
BEGIN
    IF NOT ((OLD.status = 'DRAFT' AND NEW.status = 'PENDING_REVIEW')
         OR (OLD.status = 'PENDING_REVIEW' AND NEW.status IN ('LIVE', 'REJECTED'))
         OR (OLD.status = 'REJECTED' AND NEW.status IN ('DRAFT', 'PENDING_REVIEW'))
         OR (OLD.status = 'LIVE' AND NEW.status IN ('SUCCESSFUL', 'FAILED', 'SUSPENDED'))) THEN
        RAISE EXCEPTION 'Campaign % cannot change from % to %',
            OLD.campaign_id, OLD.status, NEW.status
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_campaign_transition
    BEFORE UPDATE OF status ON Campaign
    FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION check_campaign_transition();

-- T13. A pledge leaves HELD once. CAPTURED and REFUNDED are final.
CREATE OR REPLACE FUNCTION keep_settled_pledge() RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'A pledge cannot change from % to %', OLD.status, NEW.status
        USING ERRCODE = 'check_violation';
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_pledge_transition
    BEFORE UPDATE OF status ON Pledge
    FOR EACH ROW WHEN (OLD.status <> 'HELD' AND OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION keep_settled_pledge();

-- T14. A tier never has more active pledges than its limit. Both sides lock the
-- tier row, so two pledges cannot take the last unit.
CREATE OR REPLACE FUNCTION check_pledge_quota() RETURNS TRIGGER AS $$
DECLARE
    tier_limit INT;
BEGIN
    SELECT quantity_limit INTO tier_limit FROM RewardTier
    WHERE campaign_id = NEW.campaign_id AND tier_no = NEW.tier_no
    FOR NO KEY UPDATE;
    IF tier_limit <= (SELECT COUNT(*) FROM Pledge
                      WHERE campaign_id = NEW.campaign_id AND tier_no = NEW.tier_no
                        AND backer_id <> NEW.backer_id
                        AND status IN ('HELD', 'CAPTURED')) THEN
        RAISE EXCEPTION 'Tier % of campaign % is sold out', NEW.tier_no, NEW.campaign_id
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_pledge_quota
    BEFORE INSERT OR UPDATE OF tier_no ON Pledge
    FOR EACH ROW EXECUTE FUNCTION check_pledge_quota();

CREATE OR REPLACE FUNCTION check_tier_limit() RETURNS TRIGGER AS $$
BEGIN
    IF NEW.quantity_limit < (SELECT COUNT(*) FROM Pledge
                             WHERE campaign_id = NEW.campaign_id AND tier_no = NEW.tier_no
                               AND status IN ('HELD', 'CAPTURED')) THEN
        RAISE EXCEPTION 'The limit of tier % is below its number of pledges', NEW.tier_no
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_tier_limit
    BEFORE UPDATE OF quantity_limit ON RewardTier
    FOR EACH ROW EXECUTE FUNCTION check_tier_limit();

-- T15. Only collected pledges with a physical item are shipped and reported.
CREATE OR REPLACE FUNCTION check_fulfilled_pledge() RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (SELECT 1
                   FROM Pledge p
                   INNER JOIN Includes i ON i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no
                   INNER JOIN PhysicalItem pi ON pi.item_id = i.item_id
                   WHERE p.backer_id = NEW.backer_id AND p.campaign_id = NEW.campaign_id
                     AND p.status = 'CAPTURED') THEN
        RAISE EXCEPTION 'Only a collected pledge with a physical item can be delivered'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_shipment_pledge
    BEFORE INSERT OR UPDATE OF backer_id, campaign_id ON Shipment
    FOR EACH ROW EXECUTE FUNCTION check_fulfilled_pledge();

CREATE OR REPLACE TRIGGER trg_report_pledge
    BEFORE INSERT OR UPDATE OF backer_id, campaign_id ON DeliveryReport
    FOR EACH ROW EXECUTE FUNCTION check_fulfilled_pledge();

-- T16. A stretch goal is above the funding goal, whichever of the two changes.
CREATE OR REPLACE FUNCTION check_stretch_target() RETURNS TRIGGER AS $$
BEGIN
    PERFORM 1 FROM Campaign WHERE campaign_id = NEW.campaign_id FOR NO KEY UPDATE;
    IF EXISTS (SELECT 1 FROM Campaign
               WHERE campaign_id = NEW.campaign_id AND funding_goal >= NEW.target_amount) THEN
        RAISE EXCEPTION 'A stretch goal must be above the funding goal'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_stretch_target
    BEFORE INSERT OR UPDATE OF campaign_id, target_amount ON StretchGoal
    FOR EACH ROW EXECUTE FUNCTION check_stretch_target();

CREATE OR REPLACE FUNCTION check_funding_goal() RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM StretchGoal
               WHERE campaign_id = NEW.campaign_id AND target_amount <= NEW.funding_goal) THEN
        RAISE EXCEPTION 'The funding goal must be below every stretch goal'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_funding_goal
    BEFORE UPDATE OF funding_goal ON Campaign
    FOR EACH ROW EXECUTE FUNCTION check_funding_goal();

-- T17. The owner and the team of a campaign earn no referral credit from it.
CREATE OR REPLACE FUNCTION check_referrer() RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM Campaign
               WHERE campaign_id = NEW.campaign_id AND creator_id = NEW.referrer_id)
       OR EXISTS (SELECT 1 FROM TeamMember
                  WHERE campaign_id = NEW.campaign_id AND member_id = NEW.referrer_id) THEN
        RAISE EXCEPTION 'The owner or a team member cannot refer backers to their own campaign'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_referrer
    BEFORE INSERT OR UPDATE OF campaign_id, referrer_id ON Referral
    FOR EACH ROW EXECUTE FUNCTION check_referrer();

-- T18. Answers can be added and changed until the due date of the survey.
CREATE OR REPLACE FUNCTION check_survey_open() RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM Survey
               WHERE campaign_id = NEW.campaign_id AND tier_no = NEW.tier_no
                 AND survey_no = NEW.survey_no AND due_date <= CURRENT_TIMESTAMP) THEN
        RAISE EXCEPTION 'Survey % is closed', NEW.survey_no
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_answer_survey_open
    BEFORE INSERT OR UPDATE OF answer_text ON Answers
    FOR EACH ROW EXECUTE FUNCTION check_survey_open();

-- T19. Replies have one level: only a top-level comment has replies.
CREATE OR REPLACE FUNCTION check_reply_depth() RETURNS TRIGGER AS $$
BEGIN
    PERFORM 1 FROM Comment WHERE comment_id = NEW.parent_comment_id FOR SHARE;
    IF EXISTS (SELECT 1 FROM Comment
               WHERE comment_id = NEW.parent_comment_id AND parent_comment_id IS NOT NULL)
       OR EXISTS (SELECT 1 FROM Comment WHERE parent_comment_id = NEW.comment_id) THEN
        RAISE EXCEPTION 'A reply cannot have replies'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_reply_depth
    BEFORE INSERT OR UPDATE OF parent_comment_id ON Comment
    FOR EACH ROW WHEN (NEW.parent_comment_id IS NOT NULL)
    EXECUTE FUNCTION check_reply_depth();

-- T20. A comment only tags the owner or the team of its campaign.
CREATE OR REPLACE FUNCTION check_tagged_member() RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (SELECT 1
                   FROM Comment cm
                   INNER JOIN Campaign c ON c.campaign_id = cm.campaign_id
                   WHERE cm.comment_id = NEW.comment_id
                     AND (c.creator_id = NEW.member_id
                          OR EXISTS (SELECT 1 FROM TeamMember tm
                                     WHERE tm.campaign_id = c.campaign_id
                                       AND tm.member_id = NEW.member_id))) THEN
        RAISE EXCEPTION 'Only the campaign team can be tagged'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_tagged_member
    BEFORE INSERT OR UPDATE ON Tags
    FOR EACH ROW EXECUTE FUNCTION check_tagged_member();

COMMIT;
