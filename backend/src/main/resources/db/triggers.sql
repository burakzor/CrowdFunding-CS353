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

-- T4. The owner and the backers of a campaign cannot join its team.
-- Serialize both ways of joining a campaign on the same row as T1.
CREATE OR REPLACE FUNCTION check_team_membership() RETURNS TRIGGER AS $$
BEGIN
    PERFORM 1 FROM Campaign WHERE campaign_id = NEW.campaign_id FOR NO KEY UPDATE;
    IF EXISTS (SELECT 1 FROM Campaign
               WHERE campaign_id = NEW.campaign_id AND creator_id = NEW.member_id) THEN
        RAISE EXCEPTION 'The owner of campaign % cannot join its team', NEW.campaign_id
            USING ERRCODE = 'check_violation';
    END IF;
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

-- T9. A pledge covers the tier minimum plus shipping, and every physical item
-- of the tier ships to the chosen region.
CREATE OR REPLACE FUNCTION check_pledge_terms() RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (SELECT 1
               FROM Includes i
               INNER JOIN PhysicalItem pi ON pi.item_id = i.item_id
               WHERE i.campaign_id = NEW.campaign_id AND i.tier_no = NEW.tier_no
                 AND NOT EXISTS (SELECT 1 FROM Ships s
                                 WHERE s.item_id = i.item_id
                                   AND s.region_id = NEW.region_id)) THEN
        RAISE EXCEPTION 'Tier % of campaign % does not ship to region %',
            NEW.tier_no, NEW.campaign_id, NEW.region_id
            USING ERRCODE = 'check_violation';
    END IF;
    IF NEW.amount < (SELECT t.min_amount
                            + COALESCE((SELECT SUM(s.cost * i.quantity)
                                        FROM Includes i
                                        INNER JOIN Ships s ON s.item_id = i.item_id
                                            AND s.region_id = NEW.region_id
                                        WHERE i.campaign_id = t.campaign_id
                                          AND i.tier_no = t.tier_no), 0)
                     FROM RewardTier t
                     WHERE t.campaign_id = NEW.campaign_id AND t.tier_no = NEW.tier_no) THEN
        RAISE EXCEPTION 'The pledge does not cover the minimum of tier % plus shipping',
            NEW.tier_no
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER trg_pledge_terms
    BEFORE INSERT OR UPDATE OF tier_no, region_id, amount ON Pledge
    FOR EACH ROW EXECUTE FUNCTION check_pledge_terms();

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
