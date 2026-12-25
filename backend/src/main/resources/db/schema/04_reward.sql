CREATE TABLE RewardTier ( -- candidate key: (campaign_id, tier_no)
    campaign_id    INT NOT NULL -- hasTier (identifying)
        REFERENCES Campaign(campaign_id) ON DELETE CASCADE,
    tier_no        INT NOT NULL
        CONSTRAINT chk_tier_no CHECK (tier_no > 0), -- partial key
    title          VARCHAR(100) NOT NULL,
    description    TEXT,
    min_amount     NUMERIC(12,2) NOT NULL
        CONSTRAINT chk_tier_min_amount CHECK (min_amount > 0),
    quantity_limit INT -- NULL = unlimited
        CONSTRAINT chk_tier_quantity_limit CHECK (quantity_limit > 0),
    PRIMARY KEY (campaign_id, tier_no),
    CONSTRAINT chk_rewardtier_finite
        CHECK (min_amount < 'Infinity'::NUMERIC)
); -- remaining_quantity() is derived: not stored, computed by query

CREATE TABLE RewardItem ( -- candidate key: item_id
    item_id     SERIAL PRIMARY KEY,
    campaign_id INT NOT NULL
        REFERENCES Campaign(campaign_id) ON DELETE CASCADE, -- definesItem
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    -- Target for the Includes foreign key, so a tier can only use items of its own campaign.
    CONSTRAINT uq_item_campaign UNIQUE (item_id, campaign_id)
);

CREATE INDEX idx_rewarditem_campaign ON RewardItem (campaign_id);

-- Item specialization (ISA, total, disjoint):
-- RewardItem -> PhysicalItem, DigitalItem
CREATE TABLE PhysicalItem ( -- candidate key: item_id
    item_id INT PRIMARY KEY REFERENCES RewardItem(item_id) ON DELETE CASCADE,
    weight  NUMERIC(8,2) NOT NULL
        CONSTRAINT chk_physical_weight CHECK (weight > 0),
    CONSTRAINT chk_physicalitem_finite
        CHECK (weight < 'Infinity'::NUMERIC)
);

CREATE TABLE DigitalItem ( -- candidate key: item_id
    item_id INT PRIMARY KEY REFERENCES RewardItem(item_id) ON DELETE CASCADE,
    link    TEXT NOT NULL
);

CREATE TABLE Includes ( -- candidate key: (item_id, tier_no)
    -- Not in the key: item_id determines it through RewardItem.
    -- Kept on purpose, so both foreign keys can share it.
    campaign_id INT NOT NULL,
    tier_no     INT NOT NULL,
    item_id     INT NOT NULL,
    quantity    INT NOT NULL
        CONSTRAINT chk_includes_quantity CHECK (quantity > 0),
    PRIMARY KEY (item_id, tier_no),
    CONSTRAINT fk_includes_tier FOREIGN KEY (campaign_id, tier_no)
        REFERENCES RewardTier(campaign_id, tier_no) ON DELETE CASCADE,
    -- NO ACTION: an item that is still in a tier cannot be deleted.
    CONSTRAINT fk_includes_item FOREIGN KEY (item_id, campaign_id)
        REFERENCES RewardItem(item_id, campaign_id) ON DELETE NO ACTION
);

CREATE INDEX idx_includes_tier ON Includes (campaign_id, tier_no);

CREATE TABLE ShippingRegion ( -- candidate keys: region_id, region_name
    region_id   SERIAL PRIMARY KEY,
    region_name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE Ships ( -- candidate key: (item_id, region_id)
    item_id                 INT NOT NULL
        REFERENCES PhysicalItem(item_id) ON DELETE CASCADE,
    region_id               INT NOT NULL
        REFERENCES ShippingRegion(region_id) ON DELETE CASCADE,
    cost                    NUMERIC(12,2) NOT NULL
        CONSTRAINT chk_ships_cost CHECK (cost >= 0),
    estimated_delivery_date DATE NOT NULL,
    PRIMARY KEY (item_id, region_id),
    CONSTRAINT chk_ships_finite
        CHECK (cost < 'Infinity'::NUMERIC)
);

CREATE INDEX idx_ships_region ON Ships (region_id);
