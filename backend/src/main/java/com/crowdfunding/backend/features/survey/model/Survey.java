package com.crowdfunding.backend.features.survey.model;

import java.time.OffsetDateTime;

/**
 * A survey with its progress. recipientCount: backers whose pledge to the tier
 * was collected. answeredCount: those who answered every question.
 */
public record Survey(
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
