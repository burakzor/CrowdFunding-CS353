-- Two levels only (category, subcategory): also enforced by trg_category_depth.
CREATE TABLE Category ( -- candidate keys: category_id, lower(name)
    category_id        SERIAL PRIMARY KEY,
    name               VARCHAR(50) NOT NULL,
    parent_category_id INT
        REFERENCES Category(category_id) ON DELETE RESTRICT, -- category_of
    CONSTRAINT chk_category_name CHECK (length(trim(name)) > 0),
    CONSTRAINT chk_category_not_own_parent
        CHECK (parent_category_id <> category_id)
);

-- Case-insensitive uniqueness: 'Games', 'games' and 'GAMES' are the same name.
CREATE UNIQUE INDEX uq_category_name ON Category (lower(name));
CREATE INDEX idx_category_parent ON Category (parent_category_id);
