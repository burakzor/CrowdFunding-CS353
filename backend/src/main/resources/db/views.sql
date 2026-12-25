-- V1. current_amount() of Campaign and the values derived from it.
-- Refunded pledges count only for failed or suspended campaigns, so their
-- pages still show how much was pledged before the pledges were released.
CREATE OR REPLACE VIEW CampaignProgress AS
SELECT c.campaign_id,
       COALESCE(SUM(p.amount), 0) AS current_amount,
       COUNT(p.backer_id) AS backer_count,
       LEAST(FLOOR(100 * COALESCE(SUM(p.amount), 0) / c.funding_goal), 2147483647)::INT
           AS progress_pct,
       CASE WHEN c.deadline IS NULL THEN NULL
            ELSE GREATEST(0, CEIL(EXTRACT(EPOCH FROM
                     (c.deadline - CURRENT_TIMESTAMP)) / 86400))::INT
       END AS days_left
FROM Campaign c
LEFT OUTER JOIN Pledge p ON p.campaign_id = c.campaign_id
    AND (p.status IN ('HELD', 'CAPTURED')
         OR (c.status IN ('FAILED', 'SUSPENDED')
             AND p.status = 'REFUNDED'))
GROUP BY c.campaign_id, c.funding_goal, c.deadline;

-- V2. Cards of the Explore page: live campaigns whose deadline has not passed.
CREATE OR REPLACE VIEW LiveCampaignCard AS
SELECT c.campaign_id, c.title, c.description, c.funding_goal,
       c.start_date, c.deadline,
       c.category_id, cat.name AS category_name,
       c.creator_id, u.user_name AS creator_name,
       cp.current_amount, cp.backer_count, cp.progress_pct, cp.days_left
FROM Campaign c
INNER JOIN Category cat ON cat.category_id = c.category_id
INNER JOIN Users u ON u.user_id = c.creator_id
INNER JOIN CampaignProgress cp ON cp.campaign_id = c.campaign_id
WHERE c.status = 'LIVE'
  AND c.deadline > CURRENT_TIMESTAMP;
