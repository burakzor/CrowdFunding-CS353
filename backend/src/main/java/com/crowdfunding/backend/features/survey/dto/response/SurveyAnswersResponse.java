package com.crowdfunding.backend.features.survey.dto.response;

import java.util.List;

/** What the campaign owner sees: the questions and each backer's answers. */
public record SurveyAnswersResponse(SurveyResponse survey, List<Question> questions, List<Backer> backers) {

    public record Question(int questionNo, String text, String type) {
    }

    public record Backer(int backerId, String backerName, List<Answer> answers) {
    }

    public record Answer(int questionNo, String answer) {
    }
}
