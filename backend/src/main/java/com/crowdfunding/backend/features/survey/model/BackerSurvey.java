package com.crowdfunding.backend.features.survey.model;

import java.time.OffsetDateTime;

/** A survey the backer received. open: it can still be answered. */
public record BackerSurvey(
        int campaignId,
        String campaignTitle,
        int tierNo,
        int surveyNo,
        String title,
        OffsetDateTime dueDate,
        boolean open) {
}
