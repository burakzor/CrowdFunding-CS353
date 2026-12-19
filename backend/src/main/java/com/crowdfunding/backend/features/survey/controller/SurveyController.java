package com.crowdfunding.backend.features.survey.controller;

import com.crowdfunding.backend.features.survey.dto.request.CreateSurveyRequest;
import com.crowdfunding.backend.features.survey.dto.request.SubmitAnswersRequest;
import com.crowdfunding.backend.features.survey.dto.response.BackerSurveyResponse;
import com.crowdfunding.backend.features.survey.dto.response.SurveyAnswersResponse;
import com.crowdfunding.backend.features.survey.dto.response.SurveyResponse;
import com.crowdfunding.backend.features.survey.service.SurveyService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Under /api/surveys rather than /api/campaigns, because GET /api/campaigns/** is public. */
@RestController
@RequestMapping("/api/surveys")
public class SurveyController {

    private final SurveyService surveyService;

    public SurveyController(SurveyService surveyService) {
        this.surveyService = surveyService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SurveyResponse createSurvey(@AuthenticationPrincipal AuthUser user,
                                       @Valid @RequestBody CreateSurveyRequest request) {
        return surveyService.createSurvey(user.userId(), request);
    }

    @GetMapping
    public List<SurveyResponse> getSurveys(@AuthenticationPrincipal AuthUser user, @RequestParam int campaignId) {
        return surveyService.getSurveys(user.userId(), campaignId);
    }

    @GetMapping("/{campaignId}/{tierNo}/{surveyNo}/answers")
    public SurveyAnswersResponse getAnswers(@AuthenticationPrincipal AuthUser user, @PathVariable int campaignId,
                                            @PathVariable int tierNo, @PathVariable int surveyNo) {
        return surveyService.getAnswers(user.userId(), campaignId, tierNo, surveyNo);
    }

    @GetMapping("/mine")
    public List<BackerSurveyResponse> getMySurveys(@AuthenticationPrincipal AuthUser user) {
        return surveyService.getBackerSurveys(user.userId());
    }

    /** No tier in the path: it is the one the backer pledged to (K3). */
    @PutMapping("/{campaignId}/{surveyNo}/answers")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void submitAnswers(@AuthenticationPrincipal AuthUser user, @PathVariable int campaignId,
                              @PathVariable int surveyNo, @Valid @RequestBody SubmitAnswersRequest request) {
        surveyService.submitAnswers(user.userId(), campaignId, surveyNo, request);
    }
}
