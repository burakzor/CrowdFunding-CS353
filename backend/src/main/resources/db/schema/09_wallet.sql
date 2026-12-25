CREATE TABLE Wallet ( -- candidate keys: wallet_id, member_id
    wallet_id    SERIAL PRIMARY KEY,
    member_id    INT NOT NULL UNIQUE
        REFERENCES Member(user_id) ON DELETE CASCADE, -- owns
    -- System credits and refunds can exceed the deposit limit.
    balance      NUMERIC(32,2) NOT NULL DEFAULT 0,
    held_balance NUMERIC(32,2) NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_wallet_balance CHECK (balance >= 0),
    CONSTRAINT chk_wallet_held_balance CHECK (held_balance >= 0),
    CONSTRAINT chk_wallet_finite
        CHECK (balance < 'Infinity'::NUMERIC AND held_balance < 'Infinity'::NUMERIC)
);
