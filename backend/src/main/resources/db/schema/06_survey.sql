CREATE TABLE Survey ( -- candidate key: (campaign_id, tier_no, survey_no)
    campaign_id INT NOT NULL,
    tier_no     INT NOT NULL,
    survey_no   INT NOT NULL
        CONSTRAINT chk_survey_no CHECK (survey_no > 0), -- partial key
    title       VARCHAR(100) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    due_date    TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (campaign_id, tier_no, survey_no),
    CONSTRAINT fk_survey_tier FOREIGN KEY (campaign_id, tier_no)
        REFERENCES RewardTier(campaign_id, tier_no)
        ON DELETE CASCADE, -- targetsTier (identifying)
    CONSTRAINT chk_survey_due_date CHECK (due_date > created_at)
);

CREATE TABLE SurveyQuestion ( -- candidate key:
                              -- (campaign_id, tier_no, survey_no, question_no)
    campaign_id   INT NOT NULL,
    tier_no       INT NOT NULL,
    survey_no     INT NOT NULL,
    question_no   INT NOT NULL
        CONSTRAINT chk_question_no CHECK (question_no > 0), -- partial key
    question_text TEXT NOT NULL,
    question_type VARCHAR(20) NOT NULL
        CONSTRAINT chk_question_type CHECK (question_type IN
            ('SHORT_TEXT', 'LONG_TEXT', 'NUMBER', 'YES_NO', 'DATE')),
    PRIMARY KEY (campaign_id, tier_no, survey_no, question_no),
    CONSTRAINT fk_question_survey FOREIGN KEY (campaign_id, tier_no, survey_no)
        REFERENCES Survey(campaign_id, tier_no, survey_no)
        ON DELETE CASCADE -- contains (identifying)
);

CREATE TABLE Answers ( -- candidate key:
                       -- (backer_id, campaign_id, survey_no, question_no)
    backer_id   INT NOT NULL,
    campaign_id INT NOT NULL,
    -- Not in the key: (backer_id, campaign_id) determines it through Pledge.
    -- Kept on purpose, so the two foreign keys can share it (constraint K3).
    tier_no     INT NOT NULL,
    survey_no   INT NOT NULL,
    question_no INT NOT NULL,
    answer_text TEXT NOT NULL,
    PRIMARY KEY (backer_id, campaign_id, survey_no, question_no),
    -- Both foreign keys share campaign_id and tier_no, so a backer can only
    -- answer the surveys of the tier they pledged to (constraint K3).
    CONSTRAINT fk_answers_pledge FOREIGN KEY (backer_id, campaign_id, tier_no)
        REFERENCES Pledge(backer_id, campaign_id, tier_no)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_answers_question
        FOREIGN KEY (campaign_id, tier_no, survey_no, question_no)
        REFERENCES SurveyQuestion(campaign_id, tier_no, survey_no, question_no)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT chk_answers_text CHECK (length(trim(answer_text)) > 0)
);

CREATE INDEX idx_answers_question
    ON Answers (campaign_id, tier_no, survey_no, question_no);
