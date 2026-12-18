package com.crowdfunding.backend.features.survey.model;

public record BackerAnswer(int backerId, String backerName, int questionNo, String answer) {
}
