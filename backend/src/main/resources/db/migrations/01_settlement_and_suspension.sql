-- Existing installations only. Run on the application schema before deploying the new backend.
BEGIN;

ALTER TABLE Campaign ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ;

-- Some legacy campaigns have no surviving notice. Their suspension time is unknown.
UPDATE Campaign c
SET suspended_at = first_notice.created_at
FROM (
    SELECT campaign_id, MIN(created_at) AS created_at
    FROM Notification
    WHERE type = 'CAMPAIGN_SUSPENDED'
    GROUP BY campaign_id
) first_notice
WHERE c.campaign_id = first_notice.campaign_id
  AND c.status = 'SUSPENDED' AND c.suspended_at IS NULL;

ALTER TABLE Payout
    ALTER COLUMN gross_amount TYPE NUMERIC(22,2),
    ALTER COLUMN platform_fee TYPE NUMERIC(22,2);

ALTER TABLE Wallet
    ALTER COLUMN balance TYPE NUMERIC(32,2),
    ALTER COLUMN held_balance TYPE NUMERIC(32,2);

COMMIT;
