package com.crowdfunding.backend.features.survey;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.security.AuthUser;
import java.time.OffsetDateTime;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/** Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class SurveyFeatureTests {

    private static final int MERT = 3; // Owns campaign 5.
    private static final int ELIF = 4; // Answered both questions of its survey.
    private static final int CAN = 5;  // Did not back campaign 5.
    private static final int ZEYNEP = 6; // Answered only the first question.

    @Autowired
    private MockMvc mvc;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    @Test
    void ownerCreatesSurveyWithTheNextNumber() throws Exception {
        create(MERT, 5, 1)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.surveyNo").value(2))
                .andExpect(jsonPath("$.tierTitle").value("Supporter"))
                .andExpect(jsonPath("$.questionCount").value(4))
                .andExpect(jsonPath("$.answeredCount").value(0))
                .andExpect(jsonPath("$.recipientCount").value(2));
    }

    @Test
    void teamMemberManagesSurveysToo() throws Exception {
        create(CAN, 5, 1).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("NOT_CAMPAIGN_TEAM"));
        jdbc.update("INSERT INTO TeamMember (campaign_id, member_id, role) VALUES (5, 5, 'DESIGNER')", Map.of());
        create(CAN, 5, 1).andExpect(status().isCreated());
        mvc.perform(get("/api/surveys/5/1/1/answers").with(member(CAN))).andExpect(status().isOk());
    }

    @Test
    void refusesSurveyFromOthersUnfundedCampaignAndUnknownTier() throws Exception {
        create(ELIF, 5, 1).andExpect(status().isForbidden());
        create(MERT, 2, 1)
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("CAMPAIGN_NOT_FUNDED"));
        create(MERT, 5, 9).andExpect(status().isNotFound());
        create(MERT, 999, 1).andExpect(status().isNotFound());
    }

    @Test
    void refusesSurveyWithoutQuestionsOrWithAPastDueDate() throws Exception {
        mvc.perform(post("/api/surveys").with(member(MERT)).contentType(MediaType.APPLICATION_JSON).content("""
                        {"campaignId": 5, "tierNo": 1, "title": "T", "dueDate": "2020-01-01T00:00:00Z", "questions": []}
                        """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.length()").value(2));
    }

    @Test
    void ownerSeesProgressAndAnswers() throws Exception {
        mvc.perform(get("/api/surveys?campaignId=5").with(member(MERT)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].answeredCount").value(1))
                .andExpect(jsonPath("$[0].recipientCount").value(2));
        mvc.perform(get("/api/surveys/5/1/1/answers").with(member(MERT)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.questions.length()").value(2))
                .andExpect(jsonPath("$.backers[0].backerName").value("elif"))
                .andExpect(jsonPath("$.backers[0].answers[0].answer").value("Blue"))
                .andExpect(jsonPath("$.backers[1].answers.length()").value(1));
    }

    @Test
    void answersAreHiddenFromOthers() throws Exception {
        mvc.perform(get("/api/surveys?campaignId=5").with(member(ELIF))).andExpect(status().isForbidden());
        mvc.perform(get("/api/surveys/5/1/1/answers").with(member(ELIF))).andExpect(status().isForbidden());
    }

    @Test
    void backerSeesOwnAnswersOnly() throws Exception {
        mvc.perform(get("/api/surveys/mine").with(member(ZEYNEP)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].open").value(false))
                .andExpect(jsonPath("$[0].answered").value(false))
                .andExpect(jsonPath("$[0].questions[0].answer").value("Black"))
                .andExpect(jsonPath("$[0].questions[1].answer").isEmpty());
        mvc.perform(get("/api/surveys/mine").with(member(CAN))).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void backerAnswersAndChangesTheAnswers() throws Exception {
        create(MERT, 5, 1);
        answer(ELIF, 5, 2, "Matte", "2", "yes", "2026-12-31").andExpect(status().isNoContent());
        answer(ELIF, 5, 2, "Glossy", "3.5", "NO", "2026-12-31").andExpect(status().isNoContent());
        mvc.perform(get("/api/surveys/5/1/2/answers").with(member(MERT)))
                .andExpect(jsonPath("$.survey.answeredCount").value(1))
                .andExpect(jsonPath("$.backers.length()").value(1))
                .andExpect(jsonPath("$.backers[0].answers[0].answer").value("Glossy"))
                .andExpect(jsonPath("$.backers[0].answers[2].answer").value("No"));
    }

    @ParameterizedTest
    @CsvSource({"two, yes, 2026-12-31", "2, maybe, 2026-12-31", "2, yes, 31.12.2026"})
    void refusesAnswersOfTheWrongType(String number, String yesNo, String date) throws Exception {
        create(MERT, 5, 1);
        answer(ELIF, 5, 2, "Matte", number, yesNo, date)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_ANSWER"));
    }

    @Test
    void refusesMissingDuplicateAndUnknownQuestions() throws Exception {
        jdbc.update("UPDATE Survey SET due_date = CURRENT_TIMESTAMP + INTERVAL '1 day' WHERE campaign_id = 5", Map.of());
        String one = "{\"questionNo\": 1, \"answer\": \"Red\"}";
        String two = "{\"questionNo\": 2, \"answer\": \"Yes\"}";
        submit(ELIF, 5, 1, one).andExpect(jsonPath("$.code").value("ANSWER_MISSING"));
        submit(ELIF, 5, 1, one + "," + one).andExpect(jsonPath("$.code").value("DUPLICATE_ANSWER"));
        submit(ELIF, 5, 1, one + "," + two + ",{\"questionNo\": 3, \"answer\": \"x\"}")
                .andExpect(jsonPath("$.code").value("UNKNOWN_QUESTION"));
    }

    @Test
    void refusesAnswersAfterTheDueDate() throws Exception {
        submit(ELIF, 5, 1, "{\"questionNo\": 1, \"answer\": \"Red\"}")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("SURVEY_CLOSED"));
    }

    // K3

    @Test
    void refusesSurveyOfAnotherTierOrCampaign() throws Exception {
        addSurveyToSecondTier();
        // Survey 7 exists, but only for tier 2; Elif pledged to tier 1.
        submit(ELIF, 5, 7, "{\"questionNo\": 1, \"answer\": \"x\"}").andExpect(status().isNotFound());
        submit(CAN, 5, 1, "{\"questionNo\": 1, \"answer\": \"x\"}").andExpect(status().isNotFound());
        mvc.perform(get("/api/surveys/mine").with(member(ELIF))).andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void databaseRefusesAnswerToAnotherTier() {
        addSurveyToSecondTier();
        assertThatThrownBy(() -> jdbc.update("""
                INSERT INTO Answers (backer_id, campaign_id, tier_no, survey_no, question_no, answer_text)
                VALUES (4, 5, 2, 7, 1, 'x')
                """, Map.of()))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("fk_answers_pledge");
    }

    @Test
    void refundedPledgeReceivesNoSurvey() throws Exception {
        // Both backed tier 1 of campaign 2. They also have the survey of campaign 5.
        addSurvey(2, 1);
        jdbc.update("UPDATE Pledge SET status = 'CAPTURED' WHERE backer_id = 6 AND campaign_id = 2", Map.of());
        jdbc.update("UPDATE Pledge SET status = 'REFUNDED' WHERE backer_id = 4 AND campaign_id = 2", Map.of());
        mvc.perform(get("/api/surveys/mine").with(member(ZEYNEP))).andExpect(jsonPath("$.length()").value(2));
        mvc.perform(get("/api/surveys/mine").with(member(ELIF))).andExpect(jsonPath("$.length()").value(1));
    }

    private void addSurveyToSecondTier() {
        jdbc.update("INSERT INTO RewardTier (campaign_id, tier_no, title, min_amount) VALUES (5, 2, 'Other', 5)",
                Map.of());
        addSurvey(5, 2);
    }

    private void addSurvey(int campaignId, int tierNo) {
        var tier = Map.of("campaignId", campaignId, "tierNo", tierNo);
        jdbc.update("""
                INSERT INTO Survey (campaign_id, tier_no, survey_no, title, due_date)
                VALUES (:campaignId, :tierNo, 7, 'Other tier', CURRENT_TIMESTAMP + INTERVAL '1 day')
                """, tier);
        jdbc.update("""
                INSERT INTO SurveyQuestion (campaign_id, tier_no, survey_no, question_no, question_text, question_type)
                VALUES (:campaignId, :tierNo, 7, 1, 'Q', 'SHORT_TEXT')
                """, tier);
    }

    private ResultActions create(int userId, int campaignId, int tierNo) throws Exception {
        return mvc.perform(post("/api/surveys").with(member(userId)).contentType(MediaType.APPLICATION_JSON).content("""
                {"campaignId": %d, "tierNo": %d, "title": "Extras", "dueDate": "%s", "questions": [
                  {"text": "Finish?", "type": "SHORT_TEXT"}, {"text": "How many?", "type": "NUMBER"},
                  {"text": "Gift wrap?", "type": "YES_NO"}, {"text": "Needed by?", "type": "DATE"}]}
                """.formatted(campaignId, tierNo, OffsetDateTime.now().plusDays(7))));
    }

    private ResultActions answer(int userId, int campaignId, int surveyNo, String... answers) throws Exception {
        StringBuilder body = new StringBuilder();
        for (int i = 0; i < answers.length; i++) {
            body.append(i == 0 ? "" : ",")
                    .append("{\"questionNo\": %d, \"answer\": \"%s\"}".formatted(i + 1, answers[i]));
        }
        return submit(userId, campaignId, surveyNo, body.toString());
    }

    private ResultActions submit(int userId, int campaignId, int surveyNo, String answers) throws Exception {
        return mvc.perform(put("/api/surveys/" + campaignId + "/" + surveyNo + "/answers").with(member(userId))
                .contentType(MediaType.APPLICATION_JSON).content("{\"answers\": [" + answers + "]}"));
    }

    private static RequestPostProcessor member(int userId) {
        return authentication(new AuthUser(userId, "member" + userId, AuthUser.Role.MEMBER).toAuthentication());
    }
}
