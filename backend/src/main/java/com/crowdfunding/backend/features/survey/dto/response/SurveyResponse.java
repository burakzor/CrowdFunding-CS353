package com.crowdfunding.backend.features.survey.dto.response;

import java.time.OffsetDateTime;

public record SurveyResponse(
        int campaignId,
        int tierNo,
        String tierTitle,
        int surveyNo,
        String title,
        OffsetDateTime createdAt,
        OffsetDateTime dueDate,
        int questionCount,
        int answeredCount,
        int recipientCount) {
}
