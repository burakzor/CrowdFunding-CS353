CREATE TABLE Category ( -- candidate keys: category_id, name
    category_id        SERIAL PRIMARY KEY,
    name               VARCHAR(50) NOT NULL UNIQUE,
    parent_category_id INT
        REFERENCES Category(category_id) ON DELETE RESTRICT, -- category_of
    CONSTRAINT chk_category_not_own_parent
        CHECK (parent_category_id <> category_id)
);

CREATE INDEX idx_category_parent ON Category (parent_category_id);
