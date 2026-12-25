CREATE TABLE Pledge ( -- candidate key: (backer_id, campaign_id)
    backer_id   INT NOT NULL,
    campaign_id INT NOT NULL,
    tier_no     INT NOT NULL,
    region_id   INT NOT NULL, -- shipping_to
    amount      NUMERIC(12,2) NOT NULL,
    pledge_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status      VARCHAR(10) NOT NULL DEFAULT 'HELD',
    PRIMARY KEY (backer_id, campaign_id),
    CONSTRAINT fk_pledge_backer FOREIGN KEY (backer_id)
        REFERENCES Backer(user_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_pledge_campaign FOREIGN KEY (campaign_id)
        REFERENCES Campaign(campaign_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_pledge_tier FOREIGN KEY (campaign_id, tier_no)
        REFERENCES RewardTier(campaign_id, tier_no)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_pledge_region FOREIGN KEY (region_id)
        REFERENCES ShippingRegion(region_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_pledge_amount CHECK (amount > 0),
    CONSTRAINT chk_pledge_status
        CHECK (status IN ('HELD', 'CAPTURED', 'REFUNDED')),
    -- Target for the Answers foreign key (constraint K3).
    CONSTRAINT uq_pledge_tier UNIQUE (backer_id, campaign_id, tier_no),
    CONSTRAINT chk_pledge_finite
        CHECK (amount < 'Infinity'::NUMERIC)
);

CREATE INDEX idx_pledge_campaign_tier ON Pledge (campaign_id, tier_no);

CREATE TABLE Referral ( -- candidate key: (backer_id, campaign_id)
    backer_id     INT NOT NULL,
    campaign_id   INT NOT NULL,
    referrer_id   INT NOT NULL,
    referral_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status        VARCHAR(10) NOT NULL DEFAULT 'CONFIRMED',
    PRIMARY KEY (backer_id, campaign_id),
    CONSTRAINT fk_referral_pledge FOREIGN KEY (backer_id, campaign_id)
        REFERENCES Pledge(backer_id, campaign_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_referral_referrer FOREIGN KEY (referrer_id)
        REFERENCES Member(user_id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_referral_not_self CHECK (referrer_id <> backer_id),
    CONSTRAINT chk_referral_status
        CHECK (status IN ('PENDING', 'CONFIRMED', 'CREDITED'))
);

CREATE INDEX idx_referral_referrer ON Referral (referrer_id);
CREATE INDEX idx_referral_campaign ON Referral (campaign_id);

CREATE TABLE Payout ( -- candidate keys: payout_id, campaign_id
    payout_id    SERIAL,
    campaign_id  INT NOT NULL,
    gross_amount NUMERIC(22,2) NOT NULL,
    platform_fee NUMERIC(22,2) NOT NULL,
    payout_date  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_payout PRIMARY KEY (payout_id),
    CONSTRAINT uq_payout_campaign UNIQUE (campaign_id),
    CONSTRAINT fk_payout_campaign FOREIGN KEY (campaign_id)
        REFERENCES Campaign(campaign_id),
    CONSTRAINT chk_payout_gross_positive CHECK (gross_amount > 0),
    CONSTRAINT chk_payout_fee_nonnegative CHECK (platform_fee >= 0),
    CONSTRAINT chk_payout_fee_le_gross CHECK (platform_fee <= gross_amount),
    CONSTRAINT chk_payout_finite
        CHECK (gross_amount < 'Infinity'::NUMERIC AND platform_fee < 'Infinity'::NUMERIC)
);
