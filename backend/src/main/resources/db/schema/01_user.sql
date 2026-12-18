CREATE TABLE Users ( -- candidate keys: user_id, lower(user_name), lower(user_email)
    user_id           SERIAL PRIMARY KEY,
    full_name         VARCHAR(150) NOT NULL,
    user_name         VARCHAR(100) NOT NULL,
    user_email        VARCHAR(255) NOT NULL,
    password          VARCHAR(255) NOT NULL,
    account_status    VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    registration_date TIMESTAMPTZ  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    phone_number      VARCHAR(30),
    CONSTRAINT chk_user_full_name CHECK (length(trim(full_name)) > 0),
    -- Login accepts a user name or an email, so a user name must never look like an email.
    CONSTRAINT chk_user_name
        CHECK (length(trim(user_name)) > 0 AND position('@' IN user_name) = 0),
    CONSTRAINT chk_user_email CHECK (position('@' IN user_email) > 1),
    CONSTRAINT chk_user_status
        CHECK (account_status IN ('ACTIVE', 'SUSPENDED', 'DISABLED'))
);

-- Case-insensitive uniqueness: 'Ali' and 'ali' are the same user name.
CREATE UNIQUE INDEX uq_user_name ON Users (lower(user_name));
CREATE UNIQUE INDEX uq_user_email ON Users (lower(user_email));

-- User specialization (ISA, total, disjoint): Users -> Admin, Member
CREATE TABLE Admin ( -- candidate key: user_id
    user_id INT PRIMARY KEY REFERENCES Users(user_id) ON DELETE CASCADE
);

CREATE TABLE Member ( -- candidate key: user_id
    user_id INT PRIMARY KEY REFERENCES Users(user_id) ON DELETE CASCADE
);

-- Member specialization (ISA, overlapping): Member -> Creator, Backer
CREATE TABLE Creator ( -- candidate key: user_id
    user_id INT PRIMARY KEY REFERENCES Member(user_id) ON DELETE CASCADE,
    bio     TEXT
);

CREATE TABLE Backer ( -- candidate key: user_id
    user_id     INT PRIMARY KEY REFERENCES Member(user_id) ON DELETE CASCADE,
    street      VARCHAR(255), -- address (composite)
    city        VARCHAR(100),
    postal_code VARCHAR(20),
    country     VARCHAR(100),
    -- The address is copied into Shipment, which needs all four parts.
    CONSTRAINT chk_backer_address CHECK (
        (street IS NULL AND city IS NULL AND postal_code IS NULL
            AND country IS NULL) OR
        (street IS NOT NULL AND city IS NOT NULL AND postal_code IS NOT NULL
            AND country IS NOT NULL))
);
