CREATE TABLE Campaign ( -- candidate key: campaign_id
    campaign_id  SERIAL PRIMARY KEY,
    creator_id   INT NOT NULL
        REFERENCES Creator(user_id) ON DELETE RESTRICT, -- creates
    category_id  INT NOT NULL
        REFERENCES Category(category_id) ON DELETE RESTRICT, -- belongsTo
    admin_id     INT REFERENCES Admin(user_id) ON DELETE RESTRICT, -- reviewedBy
    title        VARCHAR(120) NOT NULL,
    description  TEXT NOT NULL,
    funding_goal NUMERIC(12,2) NOT NULL
        CONSTRAINT chk_campaign_goal CHECK (funding_goal > 0),
    start_date   TIMESTAMPTZ,
    deadline     TIMESTAMPTZ,
    suspended_at TIMESTAMPTZ,
    status       VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
        CONSTRAINT chk_campaign_status CHECK (status IN ('DRAFT',
            'PENDING_REVIEW', 'REJECTED', 'LIVE', 'SUCCESSFUL', 'FAILED',
            'SUSPENDED')),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    decision     VARCHAR(10) -- reviewedBy
        CONSTRAINT chk_campaign_decision
            CHECK (decision IN ('APPROVED', 'REJECTED')),
    review_date  TIMESTAMPTZ, -- reviewedBy
    reason       TEXT,        -- reviewedBy
    CONSTRAINT chk_campaign_duration CHECK (deadline > start_date
        AND deadline <= start_date + INTERVAL '60 days'),
    -- "decision IS NOT NULL" is required: with a NULL decision the comparison
    -- is unknown, and a CHECK accepts unknown.
    CONSTRAINT chk_campaign_live_ready CHECK (
        status IN ('DRAFT', 'PENDING_REVIEW', 'REJECTED')
        OR (decision IS NOT NULL AND decision = 'APPROVED'
            AND start_date IS NOT NULL AND deadline IS NOT NULL)),
    CONSTRAINT chk_campaign_review_complete
        CHECK ((decision IS NULL) = (review_date IS NULL)),
    CONSTRAINT chk_campaign_reviewer
        CHECK ((admin_id IS NULL) = (decision IS NULL)),
    CONSTRAINT chk_campaign_reject_reason
        CHECK (decision IS DISTINCT FROM 'REJECTED'
            OR (reason IS NOT NULL AND length(trim(reason)) > 0)),
    CONSTRAINT chk_campaign_finite
        CHECK (funding_goal < 'Infinity'::NUMERIC)
);

CREATE INDEX idx_campaign_creator ON Campaign (creator_id);
CREATE INDEX idx_campaign_category ON Campaign (category_id);
CREATE INDEX idx_campaign_status_deadline ON Campaign (status, deadline);

CREATE TABLE StretchGoal ( -- candidate keys: (campaign_id, goal_no),
                           -- (campaign_id, target_amount)
    campaign_id   INT NOT NULL
        REFERENCES Campaign(campaign_id) ON DELETE CASCADE, -- hasStretchGoal
    goal_no       INT NOT NULL CONSTRAINT chk_goal_no CHECK (goal_no > 0),
    description   TEXT NOT NULL,
    target_amount NUMERIC(12,2) NOT NULL
        CONSTRAINT chk_goal_target CHECK (target_amount > 0),
    unlocked_at   TIMESTAMPTZ,
    PRIMARY KEY (campaign_id, goal_no),
    CONSTRAINT uq_goal_target UNIQUE (campaign_id, target_amount),
    CONSTRAINT chk_stretchgoal_finite
        CHECK (target_amount < 'Infinity'::NUMERIC)
);

CREATE TABLE TeamMember ( -- candidate key: (campaign_id, member_id)
    campaign_id INT NOT NULL
        REFERENCES Campaign(campaign_id) ON DELETE CASCADE,
    member_id   INT NOT NULL REFERENCES Member(user_id) ON DELETE CASCADE,
    role        VARCHAR(20) NOT NULL
        CONSTRAINT chk_team_role CHECK (role IN ('MANAGER', 'DESIGNER',
            'ENGINEER', 'MARKETER', 'DEVELOPER', 'OTHER')),
    joined_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (campaign_id, member_id)
);

CREATE INDEX idx_teammember_member ON TeamMember (member_id);

-- Issue #3 extends the report with invitations. Only acceptance creates a
-- TeamMember row. Pending and declined invites grant no role and do not
-- affect pledge eligibility (T1) or team notifications.
CREATE TABLE TeamInvitation ( -- candidate key: (campaign_id, member_id)
    campaign_id INT NOT NULL
        REFERENCES Campaign(campaign_id) ON DELETE CASCADE,
    member_id   INT NOT NULL
        REFERENCES Member(user_id) ON DELETE CASCADE,
    role        VARCHAR(20) NOT NULL
        CONSTRAINT chk_invitation_role CHECK (role IN ('MANAGER', 'DESIGNER',
            'ENGINEER', 'MARKETER', 'DEVELOPER', 'OTHER')),
    status      VARCHAR(10) NOT NULL DEFAULT 'PENDING'
        CONSTRAINT chk_invitation_status
            CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED')),
    invited_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (campaign_id, member_id)
);

CREATE INDEX idx_invitation_member ON TeamInvitation (member_id, status);
