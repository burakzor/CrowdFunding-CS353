CREATE TABLE SetReminder ( -- candidate key: (backer_id, campaign_id)
    backer_id    INT NOT NULL,
    campaign_id  INT NOT NULL,
    hours_before INT NOT NULL,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_sent      BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT pk_setreminder PRIMARY KEY (backer_id, campaign_id),
    CONSTRAINT fk_setreminder_backer FOREIGN KEY (backer_id)
        REFERENCES Backer(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_setreminder_campaign FOREIGN KEY (campaign_id)
        REFERENCES Campaign(campaign_id) ON DELETE CASCADE,
    CONSTRAINT chk_setreminder_hours_positive CHECK (hours_before > 0)
);

CREATE INDEX idx_setreminder_campaign ON SetReminder (campaign_id);
