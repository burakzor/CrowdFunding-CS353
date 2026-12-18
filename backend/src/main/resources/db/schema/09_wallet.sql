CREATE TABLE Wallet ( -- candidate keys: wallet_id, member_id
    wallet_id    SERIAL PRIMARY KEY,
    member_id    INT NOT NULL UNIQUE
        REFERENCES Member(user_id) ON DELETE CASCADE, -- owns
    balance      NUMERIC(12,2) NOT NULL DEFAULT 0,
    held_balance NUMERIC(12,2) NOT NULL DEFAULT 0,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_wallet_balance CHECK (balance >= 0),
    CONSTRAINT chk_wallet_held_balance CHECK (held_balance >= 0)
);
