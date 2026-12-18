package com.crowdfunding.backend.features.notification.repository;

import com.crowdfunding.backend.features.notification.model.Notification;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/** Every member-facing query filters by member_id, so a member only sees their own notifications. */
@Repository
public class NotificationRepository {

    private static final RowMapper<Notification> NOTIFICATION_MAPPER = (rs, rowNum) -> new Notification(
            rs.getInt("notification_id"),
            NotificationType.valueOf(rs.getString("type")),
            rs.getString("message"),
            rs.getObject("created_at", OffsetDateTime.class),
            rs.getBoolean("is_read"),
            rs.getInt("campaign_id"),
            rs.getString("campaign_title"));

    private final NamedParameterJdbcTemplate jdbc;

    public NotificationRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // N1.
    public List<Notification> findPage(int memberId, int limit, long offset) {
        String sql = """
                SELECT n.notification_id, n.type, n.message, n.created_at, n.is_read,
                       n.campaign_id, c.title AS campaign_title
                FROM Notification n
                INNER JOIN Campaign c ON c.campaign_id = n.campaign_id
                WHERE n.member_id = :memberId
                ORDER BY n.created_at DESC, n.notification_id DESC
                LIMIT :limit OFFSET :offset
                """;
        return jdbc.query(sql, Map.of("memberId", memberId, "limit", limit, "offset", offset),
                NOTIFICATION_MAPPER);
    }

    // Total for the paging of N1.
    public long countAll(int memberId) {
        String sql = """
                SELECT COUNT(*)
                FROM Notification
                WHERE member_id = :memberId
                """;
        return jdbc.queryForObject(sql, Map.of("memberId", memberId), Long.class);
    }

    // N2.
    public long countUnread(int memberId) {
        String sql = """
                SELECT COUNT(*) AS unread
                FROM Notification
                WHERE member_id = :memberId AND is_read = FALSE
                """;
        return jdbc.queryForObject(sql, Map.of("memberId", memberId), Long.class);
    }

    // N3. 0 rows: no such notification for this member.
    public int markRead(int notificationId, int memberId) {
        String sql = """
                UPDATE Notification
                SET is_read = TRUE
                WHERE notification_id = :notificationId AND member_id = :memberId
                """;
        return jdbc.update(sql, Map.of("notificationId", notificationId, "memberId", memberId));
    }

    // N4.
    public int markAllRead(int memberId) {
        String sql = """
                UPDATE Notification
                SET is_read = TRUE
                WHERE member_id = :memberId AND is_read = FALSE
                """;
        return jdbc.update(sql, Map.of("memberId", memberId));
    }

    // N5. 0 rows: no such notification for this member.
    public int delete(int notificationId, int memberId) {
        String sql = """
                DELETE FROM Notification
                WHERE notification_id = :notificationId AND member_id = :memberId
                """;
        return jdbc.update(sql, Map.of("notificationId", notificationId, "memberId", memberId));
    }

    public void insert(int memberId, int campaignId, NotificationType type, String message) {
        String sql = """
                INSERT INTO Notification (member_id, campaign_id, type, message)
                VALUES (:memberId, :campaignId, :type, :message)
                """;
        jdbc.update(sql, Map.of("memberId", memberId, "campaignId", campaignId,
                "type", type.name(), "message", message));
    }

    // DL3 step 6, DL4 step 3, suspension: every backer whose pledge is still held.
    public int insertForHeldBackers(int campaignId, NotificationType type, String message) {
        String sql = """
                INSERT INTO Notification (member_id, campaign_id, type, message)
                SELECT p.backer_id, p.campaign_id, :type, :message
                FROM Pledge p
                WHERE p.campaign_id = :campaignId AND p.status = 'HELD'
                """;
        return jdbc.update(sql, Map.of("campaignId", campaignId, "type", type.name(), "message", message));
    }

    // DL3 step 7, DL4 step 4: the creator and the team members.
    public int insertForTeam(int campaignId, NotificationType type, String message) {
        String sql = """
                INSERT INTO Notification (member_id, campaign_id, type, message)
                SELECT t.member_id, :campaignId, :type, :message
                FROM (SELECT creator_id AS member_id
                      FROM Campaign
                      WHERE campaign_id = :campaignId
                      UNION
                      SELECT member_id
                      FROM TeamMember
                      WHERE campaign_id = :campaignId) AS t
                """;
        return jdbc.update(sql, Map.of("campaignId", campaignId, "type", type.name(), "message", message));
    }
}
