CREATE TABLE Shipment ( -- candidate keys: shipment_id, (backer_id, campaign_id)
    shipment_id  SERIAL PRIMARY KEY,
    backer_id    INT NOT NULL, -- shippedFor
    campaign_id  INT NOT NULL,
    carrier      VARCHAR(50) NULL,
    tracking_no  VARCHAR(60) NULL,
    ship_date    DATE NULL,
    delivered_at TIMESTAMPTZ NULL,
    status       VARCHAR(15) NOT NULL DEFAULT 'PREPARING',
    -- shipping_address (composite): same sizes as Backer, which it is copied from
    street       VARCHAR(255) NULL,
    city         VARCHAR(100) NULL,
    postal_code  VARCHAR(20) NULL,
    country      VARCHAR(100) NULL,
    CONSTRAINT uq_shipment_pledge UNIQUE (backer_id, campaign_id),
    CONSTRAINT fk_shipment_pledge FOREIGN KEY (backer_id, campaign_id)
        REFERENCES Pledge(backer_id, campaign_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_shipment_status CHECK (status IN
        ('PREPARING', 'SHIPPED', 'DELIVERED', 'LOST', 'RETURNED')),
    CONSTRAINT chk_shipment_dates
        CHECK (delivered_at IS NULL OR ship_date IS NOT NULL),
    CONSTRAINT chk_shipment_delivered
        CHECK (status <> 'DELIVERED' OR delivered_at IS NOT NULL),
    CONSTRAINT chk_shipment_address CHECK (
        (street IS NULL AND city IS NULL AND postal_code IS NULL
            AND country IS NULL) OR
        (street IS NOT NULL AND city IS NOT NULL AND postal_code IS NOT NULL
            AND country IS NOT NULL)),
    -- Once a package leaves, it must have a ship date and an address.
    CONSTRAINT chk_shipment_sent CHECK (
        status = 'PREPARING' OR (ship_date IS NOT NULL AND street IS NOT NULL)),
    CONSTRAINT chk_delivery_chronology
        CHECK (delivered_at IS NULL OR (delivered_at AT TIME ZONE 'UTC')::DATE >= ship_date)
);

CREATE INDEX idx_shipment_campaign ON Shipment (campaign_id);

CREATE TABLE DeliveryReport ( -- candidate keys: report_id,
                              -- (backer_id, campaign_id)
    report_id       SERIAL PRIMARY KEY,
    backer_id       INT NOT NULL, -- reportsOn (pledge)
    campaign_id     INT NOT NULL,
    description     TEXT NOT NULL,
    report_date     TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    -- RESOLVED: the admin agreed with the backer (counts as a confirmed report
    -- in the creator reliability score). REJECTED: the complaint was wrong.
    status          VARCHAR(12) NOT NULL DEFAULT 'OPEN',
    resolution_note TEXT NULL,
    admin_id        INT NULL, -- handledBy
    handled_date    TIMESTAMPTZ NULL,
    CONSTRAINT uq_report_pledge UNIQUE (backer_id, campaign_id),
    CONSTRAINT fk_report_pledge FOREIGN KEY (backer_id, campaign_id)
        REFERENCES Pledge(backer_id, campaign_id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_report_admin FOREIGN KEY (admin_id)
        REFERENCES Admin(user_id) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT chk_report_status CHECK (status IN
        ('OPEN', 'IN_REVIEW', 'RESOLVED', 'REJECTED')),
    CONSTRAINT chk_report_description CHECK (length(trim(description)) > 0),
    CONSTRAINT chk_report_handled CHECK (
        (admin_id IS NULL AND handled_date IS NULL) OR
        (admin_id IS NOT NULL AND handled_date IS NOT NULL)),
    -- An admin is recorded as soon as the report leaves OPEN.
    CONSTRAINT chk_report_admin_status
        CHECK ((status = 'OPEN') = (admin_id IS NULL))
);

CREATE INDEX idx_report_campaign ON DeliveryReport (campaign_id);
