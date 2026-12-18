CREATE TABLE Follows ( -- candidate key: (backer_id, creator_id)
    backer_id      INT NOT NULL,
    creator_id     INT NOT NULL,
    followed_since TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_follows PRIMARY KEY (backer_id, creator_id),
    CONSTRAINT fk_follows_backer FOREIGN KEY (backer_id)
        REFERENCES Backer(user_id) ON DELETE CASCADE,
    CONSTRAINT fk_follows_creator FOREIGN KEY (creator_id)
        REFERENCES Creator(user_id) ON DELETE CASCADE,
    CONSTRAINT chk_follows_no_self_follow CHECK (backer_id <> creator_id)
);

CREATE INDEX idx_follows_creator ON Follows (creator_id);
