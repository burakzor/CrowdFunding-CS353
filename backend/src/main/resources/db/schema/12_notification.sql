CREATE TABLE Notification ( -- candidate key: notification_id
    notification_id SERIAL,
    member_id       INT NOT NULL, -- receives
    campaign_id     INT NOT NULL, -- about
    type            VARCHAR(20) NOT NULL,
    message         TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT pk_notification PRIMARY KEY (notification_id),
    CONSTRAINT fk_notification_member FOREIGN KEY (member_id)
        REFERENCES Member(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_notification_campaign FOREIGN KEY (campaign_id)
        REFERENCES Campaign(campaign_id) ON DELETE CASCADE,
    CONSTRAINT chk_notification_type CHECK (type IN ('NEW_CAMPAIGN',
        'DEADLINE_REMINDER', 'ADDED_TO_TEAM', 'TAGGED_IN_COMMENT',
        'CAMPAIGN_APPROVED', 'CAMPAIGN_REJECTED', 'CAMPAIGN_FUNDED',
        'CAMPAIGN_FAILED', 'CAMPAIGN_SUSPENDED', 'REPORT_RESOLVED'))
);

CREATE INDEX idx_notification_member
    ON Notification (member_id, created_at DESC);
CREATE INDEX idx_notification_campaign ON Notification (campaign_id);
