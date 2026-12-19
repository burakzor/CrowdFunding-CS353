package com.crowdfunding.backend.features.survey.model;

/** One question of a survey the backer received; answer is null until it is answered. */
public record BackerSurveyRow(BackerSurvey survey, SurveyQuestion question, String answer) {
}
