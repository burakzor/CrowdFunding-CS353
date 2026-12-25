-- Existing installations only. Apply after 02_integrity.sql. Refuse inconsistent
-- legacy rows instead of modifying financial history or removing associations.
BEGIN;

LOCK TABLE Campaign, Pledge, TeamMember, Answers, RewardTier, Includes, Ships
    IN SHARE ROW EXCLUSIVE MODE;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM TeamMember tm JOIN Campaign c USING (campaign_id)
               WHERE tm.member_id = c.creator_id) THEN
        RAISE EXCEPTION 'Existing campaign owner is on the campaign team';
    END IF;
    IF EXISTS (SELECT 1 FROM Pledge p
               INNER JOIN Includes i ON i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no
               INNER JOIN PhysicalItem pi ON pi.item_id = i.item_id
               WHERE NOT EXISTS (SELECT 1 FROM Ships s
                                 WHERE s.item_id = i.item_id AND s.region_id = p.region_id)) THEN
        RAISE EXCEPTION 'Existing pledge uses a region its tier does not ship to';
    END IF;
    IF EXISTS (SELECT 1 FROM Pledge p
               INNER JOIN RewardTier t ON t.campaign_id = p.campaign_id AND t.tier_no = p.tier_no
               WHERE p.amount < t.min_amount
                   + COALESCE((SELECT SUM(s.cost * i.quantity)
                               FROM Includes i
                               INNER JOIN Ships s ON s.item_id = i.item_id
                                   AND s.region_id = p.region_id
                               WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no), 0)) THEN
        RAISE EXCEPTION 'Existing pledge does not cover its tier minimum plus shipping';
    END IF;
END;
$$;

-- A backer has one pledge per campaign, so tier_no is not part of the key.
ALTER TABLE Answers DROP CONSTRAINT IF EXISTS answers_pkey;
ALTER TABLE Answers ADD CONSTRAINT answers_pkey
    PRIMARY KEY (backer_id, campaign_id, survey_no, question_no);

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

COMMIT;
