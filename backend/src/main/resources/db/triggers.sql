-- The triggers raise with ERRCODE 'check_violation' (SQLSTATE 23514), so the
-- backend reports them as a 409 conflict instead of a 500 server error.

-- T1. Pledge eligibility: the campaign is live, and the backer is not its
-- owner or a team member.
CREATE FUNCTION check_pledge_eligibility() RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Campaign
                   WHERE campaign_id = NEW.campaign_id
                     AND status = 'LIVE'
                     AND deadline > CURRENT_TIMESTAMP) THEN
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
