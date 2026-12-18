package com.crowdfunding.backend.features.survey.model;

public record SurveyQuestion(int questionNo, String text, QuestionType type) {
}
