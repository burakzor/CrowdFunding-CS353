package com.crowdfunding.backend.features.survey.dto.response;

import java.time.OffsetDateTime;
import java.util.List;

/** What a backer sees: the questions with their own answers (null: not answered yet). */
public record BackerSurveyResponse(
        int campaignId,
        String campaignTitle,
        int surveyNo,
        String title,
        OffsetDateTime dueDate,
        boolean open,
        boolean answered,
        List<Question> questions) {

    public record Question(int questionNo, String text, String type, String answer) {
    }
}
