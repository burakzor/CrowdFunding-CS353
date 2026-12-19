package com.crowdfunding.backend.features.survey.repository;

import com.crowdfunding.backend.features.survey.model.BackerAnswer;
import com.crowdfunding.backend.features.survey.model.BackerSurvey;
import com.crowdfunding.backend.features.survey.model.BackerSurveyRow;
import com.crowdfunding.backend.features.survey.model.CampaignTeamAccess;
import com.crowdfunding.backend.features.survey.model.QuestionType;
import com.crowdfunding.backend.features.survey.model.Survey;
import com.crowdfunding.backend.features.survey.model.SurveyQuestion;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class SurveyRepository {

    private static final RowMapper<CampaignTeamAccess> ACCESS_MAPPER = (rs, rowNum) -> new CampaignTeamAccess(
            rs.getBoolean("on_team"),
            rs.getString("status"));

    private static final RowMapper<Survey> SURVEY_MAPPER = (rs, rowNum) -> new Survey(
            rs.getInt("campaign_id"),
            rs.getInt("tier_no"),
            rs.getString("tier_title"),
            rs.getInt("survey_no"),
            rs.getString("title"),
            rs.getObject("created_at", OffsetDateTime.class),
            rs.getObject("due_date", OffsetDateTime.class),
            rs.getInt("question_count"),
            rs.getInt("answered_count"),
            rs.getInt("recipient_count"));

    private static final RowMapper<SurveyQuestion> QUESTION_MAPPER = (rs, rowNum) -> new SurveyQuestion(
            rs.getInt("question_no"),
            rs.getString("question_text"),
            QuestionType.valueOf(rs.getString("question_type")));

    private static final RowMapper<BackerSurvey> BACKER_SURVEY_MAPPER = (rs, rowNum) -> new BackerSurvey(
            rs.getInt("campaign_id"),
            rs.getString("campaign_title"),
            rs.getInt("tier_no"),
            rs.getInt("survey_no"),
            rs.getString("title"),
            rs.getObject("due_date", OffsetDateTime.class),
            rs.getBoolean("is_open"));

    private static final RowMapper<BackerSurveyRow> BACKER_SURVEY_ROW_MAPPER = (rs, rowNum) -> new BackerSurveyRow(
            BACKER_SURVEY_MAPPER.mapRow(rs, rowNum),
            QUESTION_MAPPER.mapRow(rs, rowNum),
            rs.getString("answer_text"));

    private static final RowMapper<BackerAnswer> ANSWER_MAPPER = (rs, rowNum) -> new BackerAnswer(
            rs.getInt("backer_id"),
            rs.getString("user_name"),
            rs.getInt("question_no"),
            rs.getString("answer_text"));

    private final NamedParameterJdbcTemplate jdbc;

    public SurveyRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<CampaignTeamAccess> findTeamAccess(int campaignId, int userId) {
        String sql = """
                SELECT c.creator_id = :userId
                       OR EXISTS (SELECT 1
                                  FROM TeamMember t
                                  WHERE t.campaign_id = c.campaign_id AND t.member_id = :userId) AS on_team,
                       c.status
                FROM Campaign c
                WHERE c.campaign_id = :campaignId
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId, "userId", userId), ACCESS_MAPPER)
                .stream().findFirst();
    }

    // Two surveys created at the same time would otherwise get the same survey_no. False: no such tier.
    public boolean lockTier(int campaignId, int tierNo) {
        String sql = """
                SELECT tier_no
                FROM RewardTier
                WHERE campaign_id = :campaignId AND tier_no = :tierNo
                FOR UPDATE
                """;
        return !jdbc.queryForList(sql, Map.of("campaignId", campaignId, "tierNo", tierNo), Integer.class).isEmpty();
    }

    public int insertSurvey(int campaignId, int tierNo, String title, OffsetDateTime dueDate) {
        String sql = """
                INSERT INTO Survey (campaign_id, tier_no, survey_no, title, due_date)
                SELECT :campaignId, :tierNo, COALESCE(MAX(survey_no), 0) + 1, :title, :dueDate
                FROM Survey
                WHERE campaign_id = :campaignId AND tier_no = :tierNo
                RETURNING survey_no
                """;
        return jdbc.queryForObject(sql, Map.of("campaignId", campaignId, "tierNo", tierNo,
                "title", title, "dueDate", dueDate), Integer.class);
    }

    public void insertQuestions(int campaignId, int tierNo, int surveyNo, List<SurveyQuestion> questions) {
        String sql = """
                INSERT INTO SurveyQuestion (campaign_id, tier_no, survey_no, question_no,
                                            question_text, question_type)
                VALUES (:campaignId, :tierNo, :surveyNo, :questionNo, :text, :type)
                """;
        jdbc.batchUpdate(sql, questions.stream()
                .map(q -> new MapSqlParameterSource()
                        .addValue("campaignId", campaignId)
                        .addValue("tierNo", tierNo)
                        .addValue("surveyNo", surveyNo)
                        .addValue("questionNo", q.questionNo())
                        .addValue("text", q.text())
                        .addValue("type", q.type().name()))
                .toArray(MapSqlParameterSource[]::new));
    }

    public List<Survey> findByCampaign(int campaignId) {
        String sql = """
                WITH questions AS (
                    SELECT tier_no, survey_no, COUNT(*) AS question_count
                    FROM SurveyQuestion
                    WHERE campaign_id = :campaignId
                    GROUP BY tier_no, survey_no
                ),
                complete AS (
                    SELECT a.tier_no, a.survey_no, a.backer_id
                    FROM Answers a
                    INNER JOIN questions q ON q.tier_no = a.tier_no AND q.survey_no = a.survey_no
                    WHERE a.campaign_id = :campaignId
                    GROUP BY a.tier_no, a.survey_no, a.backer_id, q.question_count
                    HAVING COUNT(*) = q.question_count
                )
                SELECT s.campaign_id, s.tier_no, t.title AS tier_title, s.survey_no, s.title,
                       s.created_at, s.due_date, q.question_count,
                       (SELECT COUNT(*)
                        FROM complete c
                        WHERE c.tier_no = s.tier_no AND c.survey_no = s.survey_no) AS answered_count,
                       (SELECT COUNT(*)
                        FROM Pledge p
                        WHERE p.campaign_id = s.campaign_id AND p.tier_no = s.tier_no
                          AND p.status = 'CAPTURED') AS recipient_count
                FROM Survey s
                INNER JOIN RewardTier t ON t.campaign_id = s.campaign_id AND t.tier_no = s.tier_no
                INNER JOIN questions q ON q.tier_no = s.tier_no AND q.survey_no = s.survey_no
                WHERE s.campaign_id = :campaignId
                ORDER BY s.created_at DESC, s.tier_no, s.survey_no
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId), SURVEY_MAPPER);
    }

    public List<SurveyQuestion> findQuestions(int campaignId, int tierNo, int surveyNo) {
        String sql = """
                SELECT question_no, question_text, question_type
                FROM SurveyQuestion
                WHERE campaign_id = :campaignId AND tier_no = :tierNo AND survey_no = :surveyNo
                ORDER BY question_no
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId, "tierNo", tierNo, "surveyNo", surveyNo),
                QUESTION_MAPPER);
    }

    public List<BackerAnswer> findAnswers(int campaignId, int tierNo, int surveyNo) {
        String sql = """
                SELECT a.backer_id, u.user_name, a.question_no, a.answer_text
                FROM Answers a
                INNER JOIN Users u ON u.user_id = a.backer_id
                WHERE a.campaign_id = :campaignId AND a.tier_no = :tierNo AND a.survey_no = :surveyNo
                ORDER BY u.user_name, a.backer_id, a.question_no
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId, "tierNo", tierNo, "surveyNo", surveyNo),
                ANSWER_MAPPER);
    }

    // Every survey of the tiers the backer pledged to, one row per question.
    public List<BackerSurveyRow> findForBacker(int backerId) {
        String sql = """
                SELECT s.campaign_id, c.title AS campaign_title, s.tier_no, s.survey_no, s.title, s.due_date,
                       s.due_date > CURRENT_TIMESTAMP AS is_open,
                       q.question_no, q.question_text, q.question_type, a.answer_text
                FROM Pledge p
                INNER JOIN Campaign c ON c.campaign_id = p.campaign_id
                INNER JOIN Survey s ON s.campaign_id = p.campaign_id AND s.tier_no = p.tier_no
                INNER JOIN SurveyQuestion q ON q.campaign_id = s.campaign_id
                    AND q.tier_no = s.tier_no AND q.survey_no = s.survey_no
                LEFT OUTER JOIN Answers a ON a.backer_id = p.backer_id
                    AND a.campaign_id = q.campaign_id AND a.tier_no = q.tier_no
                    AND a.survey_no = q.survey_no AND a.question_no = q.question_no
                WHERE p.backer_id = :backerId AND p.status = 'CAPTURED'
                ORDER BY s.due_date DESC, s.campaign_id, s.survey_no, q.question_no
                """;
        return jdbc.query(sql, Map.of("backerId", backerId), BACKER_SURVEY_ROW_MAPPER);
    }

    // K3: the tier comes from the backer's own pledge. No row: the survey was not sent to this backer.
    public Optional<BackerSurvey> findOneForBacker(int backerId, int campaignId, int surveyNo) {
        String sql = """
                SELECT s.campaign_id, c.title AS campaign_title, s.tier_no, s.survey_no, s.title, s.due_date,
                       s.due_date > CURRENT_TIMESTAMP AS is_open
                FROM Pledge p
                INNER JOIN Campaign c ON c.campaign_id = p.campaign_id
                INNER JOIN Survey s ON s.campaign_id = p.campaign_id AND s.tier_no = p.tier_no
                WHERE p.backer_id = :backerId AND p.campaign_id = :campaignId
                  AND p.status = 'CAPTURED' AND s.survey_no = :surveyNo
                """;
        return jdbc.query(sql, Map.of("backerId", backerId, "campaignId", campaignId, "surveyNo", surveyNo),
                BACKER_SURVEY_MAPPER).stream().findFirst();
    }

    // Key: question number. Answers can be changed until the due date.
    public void upsertAnswers(int backerId, BackerSurvey survey, Map<Integer, String> answers) {
        String sql = """
                INSERT INTO Answers (backer_id, campaign_id, tier_no, survey_no, question_no, answer_text)
                VALUES (:backerId, :campaignId, :tierNo, :surveyNo, :questionNo, :answer)
                ON CONFLICT (backer_id, campaign_id, tier_no, survey_no, question_no)
                DO UPDATE SET answer_text = EXCLUDED.answer_text
                """;
        jdbc.batchUpdate(sql, answers.entrySet().stream()
                .map(answer -> new MapSqlParameterSource()
                        .addValue("backerId", backerId)
                        .addValue("campaignId", survey.campaignId())
                        .addValue("tierNo", survey.tierNo())
                        .addValue("surveyNo", survey.surveyNo())
                        .addValue("questionNo", answer.getKey())
                        .addValue("answer", answer.getValue()))
                .toArray(MapSqlParameterSource[]::new));
    }
}
