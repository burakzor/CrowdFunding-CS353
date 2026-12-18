CREATE TABLE Comment ( -- candidate key: comment_id
    comment_id        SERIAL PRIMARY KEY,
    user_id           INT NOT NULL
        REFERENCES Users(user_id) ON DELETE CASCADE, -- writes
    campaign_id       INT NOT NULL
        REFERENCES Campaign(campaign_id) ON DELETE CASCADE, -- postedOn
    parent_comment_id INT, -- repliesTo
    content           TEXT NOT NULL
        CONSTRAINT chk_comment_content CHECK (length(trim(content)) > 0),
    posted_at         TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_comment_campaign UNIQUE (comment_id, campaign_id),
    -- A reply stays on the same campaign as its parent (constraint K4).
    CONSTRAINT fk_comment_parent FOREIGN KEY (parent_comment_id, campaign_id)
        REFERENCES Comment(comment_id, campaign_id) ON DELETE CASCADE,
    CONSTRAINT chk_comment_not_self CHECK (parent_comment_id <> comment_id)
);

CREATE INDEX idx_comment_campaign ON Comment (campaign_id, posted_at);
CREATE INDEX idx_comment_parent ON Comment (parent_comment_id);
CREATE INDEX idx_comment_user ON Comment (user_id);

CREATE TABLE Tags ( -- candidate key: (comment_id, member_id)
    comment_id INT NOT NULL REFERENCES Comment(comment_id) ON DELETE CASCADE,
    member_id  INT NOT NULL REFERENCES Member(user_id) ON DELETE CASCADE,
    PRIMARY KEY (comment_id, member_id)
);

CREATE INDEX idx_tags_member ON Tags (member_id);
