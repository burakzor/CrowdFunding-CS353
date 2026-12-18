package com.crowdfunding.backend.features.survey.model;

/** Must match chk_question_type in 06_survey.sql. */
public enum QuestionType {
    SHORT_TEXT,
    LONG_TEXT,
    NUMBER,
    YES_NO,
    DATE
}
