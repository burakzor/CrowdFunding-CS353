package com.crowdfunding.backend.features.survey.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.survey.dto.request.CreateSurveyRequest;
import com.crowdfunding.backend.features.survey.dto.request.SubmitAnswersRequest;
import com.crowdfunding.backend.features.survey.dto.response.BackerSurveyResponse;
import com.crowdfunding.backend.features.survey.dto.response.SurveyAnswersResponse;
import com.crowdfunding.backend.features.survey.dto.response.SurveyResponse;
import com.crowdfunding.backend.features.survey.model.BackerAnswer;
import com.crowdfunding.backend.features.survey.model.BackerSurvey;
import com.crowdfunding.backend.features.survey.model.BackerSurveyRow;
import com.crowdfunding.backend.features.survey.model.CampaignTeamAccess;
import com.crowdfunding.backend.features.survey.model.Survey;
import com.crowdfunding.backend.features.survey.model.SurveyQuestion;
import com.crowdfunding.backend.features.survey.repository.SurveyRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The campaign team sends surveys to the backers of a tier once the campaign is funded. */
@Service
public class SurveyService {

    private static final int SHORT_TEXT_MAX = 255;

    private final SurveyRepository surveyRepository;

    public SurveyService(SurveyRepository surveyRepository) {
        this.surveyRepository = surveyRepository;
    }

    @Transactional
    public SurveyResponse createSurvey(int userId, CreateSurveyRequest request) {
        int campaignId = request.campaignId();
        int tierNo = request.tierNo();
        CampaignTeamAccess campaign = requireTeam(userId, campaignId);
        if (!campaign.status().equals("SUCCESSFUL")) {
            throw new BusinessRuleException("CAMPAIGN_NOT_FUNDED", "Surveys can only be sent for funded campaigns");
        }
        if (!surveyRepository.lockTier(campaignId, tierNo)) {
            throw new NotFoundException("TIER_NOT_FOUND", "Reward tier not found");
        }

        int surveyNo = surveyRepository.insertSurvey(campaignId, tierNo, request.title().trim(), request.dueDate());
        List<SurveyQuestion> questions = new ArrayList<>();
        for (CreateSurveyRequest.Question question : request.questions()) {
            questions.add(new SurveyQuestion(questions.size() + 1, question.text().trim(), question.type()));
        }
        surveyRepository.insertQuestions(campaignId, tierNo, surveyNo, questions);
        return toResponse(findSurvey(campaignId, tierNo, surveyNo));
    }

    /** For the team: the surveys of a campaign with how many backers answered. */
    @Transactional(readOnly = true)
    public List<SurveyResponse> getSurveys(int userId, int campaignId) {
        requireTeam(userId, campaignId);
        return surveyRepository.findByCampaign(campaignId).stream()
                .map(SurveyService::toResponse)
                .toList();
    }

    /** For the team: the answers of one survey, grouped by backer. */
    @Transactional(readOnly = true)
    public SurveyAnswersResponse getAnswers(int userId, int campaignId, int tierNo, int surveyNo) {
        requireTeam(userId, campaignId);
        Survey survey = findSurvey(campaignId, tierNo, surveyNo);
        List<SurveyAnswersResponse.Question> questions = surveyRepository
                .findQuestions(campaignId, tierNo, surveyNo).stream()
                .map(q -> new SurveyAnswersResponse.Question(q.questionNo(), q.text(), q.type().name()))
                .toList();

        Map<Integer, List<BackerAnswer>> byBacker = surveyRepository
                .findAnswers(campaignId, tierNo, surveyNo).stream()
                .collect(Collectors.groupingBy(BackerAnswer::backerId, LinkedHashMap::new, Collectors.toList()));
        List<SurveyAnswersResponse.Backer> backers = byBacker.values().stream()
                .map(answers -> new SurveyAnswersResponse.Backer(
                        answers.getFirst().backerId(), answers.getFirst().backerName(),
                        answers.stream()
                                .map(a -> new SurveyAnswersResponse.Answer(a.questionNo(), a.answer()))
                                .toList()))
                .toList();
        return new SurveyAnswersResponse(toResponse(survey), questions, backers);
    }

    /** For a backer: every survey they received, with their own answers. */
    @Transactional(readOnly = true)
    public List<BackerSurveyResponse> getBackerSurveys(int backerId) {
        return surveyRepository.findForBacker(backerId).stream()
                .collect(Collectors.groupingBy(BackerSurveyRow::survey, LinkedHashMap::new, Collectors.toList()))
                .entrySet().stream()
                .map(entry -> toBackerResponse(entry.getKey(), entry.getValue()))
                .toList();
    }

    /** Saves or replaces the backer's answers. Every question has to be answered. */
    @Transactional
    public void submitAnswers(int backerId, int campaignId, int surveyNo, SubmitAnswersRequest request) {
        BackerSurvey survey = surveyRepository.findOneForBacker(backerId, campaignId, surveyNo)
                .orElseThrow(SurveyService::surveyNotFound);
        if (!survey.open()) {
            throw new BusinessRuleException("SURVEY_CLOSED", "The due date of this survey has passed");
        }

        Map<Integer, String> submitted = new LinkedHashMap<>();
        for (SubmitAnswersRequest.Answer answer : request.answers()) {
            if (submitted.put(answer.questionNo(), answer.answer().trim()) != null) {
                throw new BadRequestException("DUPLICATE_ANSWER",
                        "Question " + answer.questionNo() + " is answered more than once");
            }
        }

        Map<Integer, String> answers = new LinkedHashMap<>();
        for (SurveyQuestion question : surveyRepository.findQuestions(campaignId, survey.tierNo(), surveyNo)) {
            String answer = submitted.remove(question.questionNo());
            if (answer == null) {
                throw new BadRequestException("ANSWER_MISSING", "Question " + question.questionNo() + " is not answered");
            }
            answers.put(question.questionNo(), normalize(question, answer));
        }
        if (!submitted.isEmpty()) {
            throw new BadRequestException("UNKNOWN_QUESTION",
                    "This survey has no question " + submitted.keySet().iterator().next());
        }
        surveyRepository.upsertAnswers(backerId, survey, answers);
    }

    /** Checks the answer against the question type and returns the text to store. */
    private static String normalize(SurveyQuestion question, String answer) {
        switch (question.type()) {
            case SHORT_TEXT -> {
                if (answer.length() > SHORT_TEXT_MAX) {
                    throw invalidAnswer(question, "at most " + SHORT_TEXT_MAX + " characters");
                }
            }
            case NUMBER -> {
                try {
                    new BigDecimal(answer);
                } catch (NumberFormatException ex) {
                    throw invalidAnswer(question, "a number");
                }
            }
            case YES_NO -> {
                if (answer.equalsIgnoreCase("yes")) {
                    return "Yes";
                }
                if (answer.equalsIgnoreCase("no")) {
                    return "No";
                }
                throw invalidAnswer(question, "Yes or No");
            }
            case DATE -> {
                try {
                    LocalDate.parse(answer);
                } catch (DateTimeParseException ex) {
                    throw invalidAnswer(question, "a date like 2026-12-31");
                }
            }
            case LONG_TEXT -> { }
        }
        return answer;
    }

    private CampaignTeamAccess requireTeam(int userId, int campaignId) {
        CampaignTeamAccess campaign = surveyRepository.findTeamAccess(campaignId, userId)
                .orElseThrow(() -> new NotFoundException("CAMPAIGN_NOT_FOUND", "Campaign not found"));
        if (!campaign.onTeam()) {
            throw new ForbiddenException("NOT_CAMPAIGN_TEAM", "Only the campaign team can manage its surveys");
        }
        return campaign;
    }

    private Survey findSurvey(int campaignId, int tierNo, int surveyNo) {
        return surveyRepository.findByCampaign(campaignId).stream()
                .filter(s -> s.tierNo() == tierNo && s.surveyNo() == surveyNo)
                .findFirst()
                .orElseThrow(SurveyService::surveyNotFound);
    }

    private static SurveyResponse toResponse(Survey s) {
        return new SurveyResponse(s.campaignId(), s.tierNo(), s.tierTitle(), s.surveyNo(), s.title(),
                s.createdAt(), s.dueDate(), s.questionCount(), s.answeredCount(), s.recipientCount());
    }

    private static BackerSurveyResponse toBackerResponse(BackerSurvey s, List<BackerSurveyRow> rows) {
        return new BackerSurveyResponse(s.campaignId(), s.campaignTitle(), s.surveyNo(), s.title(),
                s.dueDate(), s.open(),
                rows.stream().allMatch(row -> row.answer() != null),
                rows.stream()
                        .map(row -> new BackerSurveyResponse.Question(row.question().questionNo(),
                                row.question().text(), row.question().type().name(), row.answer()))
                        .toList());
    }

    private static BadRequestException invalidAnswer(SurveyQuestion question, String expected) {
        return new BadRequestException("INVALID_ANSWER",
                "The answer to question " + question.questionNo() + " must be " + expected);
    }

    private static NotFoundException surveyNotFound() {
        return new NotFoundException("SURVEY_NOT_FOUND", "Survey not found");
    }
}
