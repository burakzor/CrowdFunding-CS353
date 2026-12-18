package com.crowdfunding.backend.features.reminder.repository;

import com.crowdfunding.backend.features.reminder.model.DueReminder;
import com.crowdfunding.backend.features.reminder.model.Reminder;
import com.crowdfunding.backend.features.reminder.model.ReminderCheck;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class ReminderRepository {

    private static final RowMapper<Reminder> REMINDER_MAPPER = (rs, rowNum) -> new Reminder(
            rs.getInt("campaign_id"),
            rs.getString("title"),
            rs.getObject("deadline", OffsetDateTime.class),
            rs.getString("status"),
            rs.getInt("hours_before"),
            rs.getBoolean("is_sent"));

    private static final RowMapper<DueReminder> DUE_REMINDER_MAPPER = (rs, rowNum) -> new DueReminder(
            rs.getInt("backer_id"),
            rs.getInt("campaign_id"),
            rs.getString("title"),
            rs.getInt("hours_left"));

    private static final RowMapper<ReminderCheck> REMINDER_CHECK_MAPPER = (rs, rowNum) -> new ReminderCheck(
            rs.getBoolean("is_live"),
            rs.getBoolean("time_ahead"),
            rs.getObject("hours_left", Integer.class));

    private final NamedParameterJdbcTemplate jdbc;

    public ReminderRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // RM4.
    public List<Reminder> findByBacker(int backerId) {
        String sql = """
                SELECT c.campaign_id, c.title, c.deadline, c.status, r.hours_before, r.is_sent
                FROM SetReminder r
                INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
                WHERE r.backer_id = :backerId
                ORDER BY c.deadline
                """;
        return jdbc.query(sql, Map.of("backerId", backerId), REMINDER_MAPPER);
    }

    // RM3.
    public Optional<Reminder> findOne(int backerId, int campaignId) {
        String sql = """
                SELECT c.campaign_id, c.title, c.deadline, c.status, r.hours_before, r.is_sent
                FROM SetReminder r
                INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
                WHERE r.backer_id = :backerId AND r.campaign_id = :campaignId
                """;
        return jdbc.query(sql, Map.of("backerId", backerId, "campaignId", campaignId), REMINDER_MAPPER)
                .stream().findFirst();
    }

    // No row: the campaign does not exist.
    public Optional<ReminderCheck> checkCampaign(int campaignId, int hoursBefore) {
        String sql = """
                SELECT (c.status = 'LIVE' AND c.deadline > CURRENT_TIMESTAMP) AS is_live,
                       COALESCE(c.deadline - :hoursBefore * INTERVAL '1 hour'
                                > CURRENT_TIMESTAMP, FALSE) AS time_ahead,
                       FLOOR(EXTRACT(EPOCH FROM (c.deadline - CURRENT_TIMESTAMP)) / 3600)::INT
                           AS hours_left
                FROM Campaign c
                WHERE c.campaign_id = :campaignId
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId, "hoursBefore", hoursBefore),
                REMINDER_CHECK_MAPPER).stream().findFirst();
    }

    /*
     * RM1 and RM2 in one statement: creates the reminder, or changes its hours and
     * makes it unsent again. A single upsert, so a double-clicked request cannot
     * hit the primary key. 0 rows: the campaign is not live.
     */
    public int upsert(int backerId, int campaignId, int hoursBefore) {
        String sql = """
                INSERT INTO SetReminder (backer_id, campaign_id, hours_before)
                SELECT :backerId, c.campaign_id, :hoursBefore
                FROM Campaign c
                WHERE c.campaign_id = :campaignId AND c.status = 'LIVE'
                ON CONFLICT (backer_id, campaign_id)
                DO UPDATE SET hours_before = EXCLUDED.hours_before, is_sent = FALSE
                """;
        return jdbc.update(sql, Map.of("backerId", backerId, "campaignId", campaignId,
                "hoursBefore", hoursBefore));
    }

    // RM5.
    public int delete(int backerId, int campaignId) {
        String sql = """
                DELETE FROM SetReminder
                WHERE backer_id = :backerId AND campaign_id = :campaignId
                """;
        return jdbc.update(sql, Map.of("backerId", backerId, "campaignId", campaignId));
    }

    // J1, plus the rounded hours left for the message.
    public List<DueReminder> findDue() {
        String sql = """
                SELECT r.backer_id, r.campaign_id, c.title,
                       ROUND(EXTRACT(EPOCH FROM (c.deadline - CURRENT_TIMESTAMP)) / 3600)::INT
                           AS hours_left
                FROM SetReminder r
                INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
                WHERE r.is_sent = FALSE
                  AND c.status = 'LIVE'
                  AND c.deadline > CURRENT_TIMESTAMP
                  AND c.deadline - r.hours_before * INTERVAL '1 hour' <= CURRENT_TIMESTAMP
                """;
        return jdbc.query(sql, DUE_REMINDER_MAPPER);
    }

    // J2. 0 rows: another run already sent it.
    public int markSent(int backerId, int campaignId) {
        String sql = """
                UPDATE SetReminder
                SET is_sent = TRUE
                WHERE backer_id = :backerId AND campaign_id = :campaignId AND is_sent = FALSE
                """;
        return jdbc.update(sql, Map.of("backerId", backerId, "campaignId", campaignId));
    }
}
