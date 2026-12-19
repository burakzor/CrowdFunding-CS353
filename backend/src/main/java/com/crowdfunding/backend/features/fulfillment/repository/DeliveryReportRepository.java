package com.crowdfunding.backend.features.fulfillment.repository;

import com.crowdfunding.backend.features.fulfillment.model.DeliveryReport;
import com.crowdfunding.backend.features.fulfillment.model.ReportEligibility;
import com.crowdfunding.backend.features.fulfillment.model.ReportStatus;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class DeliveryReportRepository {

    private static final RowMapper<ReportEligibility> ELIGIBILITY_MAPPER = (rs, rowNum) -> new ReportEligibility(
            rs.getBoolean("collected"),
            rs.getBoolean("has_physical_item"),
            rs.getBoolean("delivered"),
            rs.getBoolean("overdue"));

    private static final RowMapper<DeliveryReport> REPORT_MAPPER = (rs, rowNum) -> new DeliveryReport(
            rs.getInt("report_id"),
            rs.getInt("campaign_id"),
            rs.getString("campaign_title"),
            rs.getString("creator_name"),
            rs.getInt("backer_id"),
            rs.getString("backer_name"),
            rs.getString("description"),
            rs.getObject("report_date", OffsetDateTime.class),
            ReportStatus.valueOf(rs.getString("status")),
            rs.getString("resolution_note"),
            rs.getObject("handled_date", OffsetDateTime.class),
            rs.getString("shipment_status"),
            rs.getString("carrier"),
            rs.getString("tracking_no"),
            rs.getObject("delivered_at", OffsetDateTime.class),
            rs.getObject("estimated_delivery", LocalDate.class),
            rs.getBoolean("late"));

    private final NamedParameterJdbcTemplate jdbc;

    public DeliveryReportRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // No row: the backer has no pledge on this campaign.
    public Optional<ReportEligibility> findEligibility(int backerId, int campaignId) {
        String sql = """
                SELECT p.status = 'CAPTURED' AS collected,
                       EXISTS (SELECT 1
                               FROM Includes i
                               INNER JOIN PhysicalItem pi ON pi.item_id = i.item_id
                               WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no)
                           AS has_physical_item,
                       COALESCE(sh.status = 'DELIVERED', FALSE) AS delivered,
                       COALESCE(sh.status IN ('LOST', 'RETURNED'), FALSE)
                           OR COALESCE(e.estimated_delivery < CURRENT_DATE, FALSE) AS overdue
                FROM Pledge p
                LEFT OUTER JOIN Shipment sh ON sh.backer_id = p.backer_id AND sh.campaign_id = p.campaign_id
                LEFT OUTER JOIN LATERAL (
                    SELECT MAX(s.estimated_delivery_date) AS estimated_delivery
                    FROM Includes i
                    INNER JOIN Ships s ON s.item_id = i.item_id AND s.region_id = p.region_id
                    WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no) e ON TRUE
                WHERE p.backer_id = :backerId AND p.campaign_id = :campaignId
                """;
        return jdbc.query(sql, Map.of("backerId", backerId, "campaignId", campaignId), ELIGIBILITY_MAPPER)
                .stream().findFirst();
    }

    public int insert(int backerId, int campaignId, String description) {
        String sql = """
                INSERT INTO DeliveryReport (backer_id, campaign_id, description)
                VALUES (:backerId, :campaignId, :description)
                RETURNING report_id
                """;
        return jdbc.queryForObject(sql, Map.of("backerId", backerId, "campaignId", campaignId,
                "description", description), Integer.class);
    }

    /** Null: every status. */
    public List<DeliveryReport> findByStatus(ReportStatus status) {
        return find(status, null, null);
    }

    public List<DeliveryReport> findByBacker(int backerId) {
        return find(null, backerId, null);
    }

    public Optional<DeliveryReport> findById(int reportId) {
        return find(null, null, reportId).stream().findFirst();
    }

    // A null filter is not applied.
    private List<DeliveryReport> find(ReportStatus status, Integer backerId, Integer reportId) {
        String sql = """
                SELECT r.report_id, r.campaign_id, c.title AS campaign_title, cu.user_name AS creator_name,
                       r.backer_id, bu.user_name AS backer_name, r.description, r.report_date, r.status,
                       r.resolution_note, r.handled_date, sh.status AS shipment_status,
                       sh.carrier, sh.tracking_no, sh.delivered_at, e.estimated_delivery,
                       COALESCE(COALESCE(CAST(sh.delivered_at AS DATE), CURRENT_DATE)
                                > e.estimated_delivery, FALSE) AS late
                FROM DeliveryReport r
                INNER JOIN Pledge p ON p.backer_id = r.backer_id AND p.campaign_id = r.campaign_id
                INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
                INNER JOIN Users cu ON cu.user_id = c.creator_id
                INNER JOIN Users bu ON bu.user_id = r.backer_id
                LEFT OUTER JOIN Shipment sh ON sh.backer_id = r.backer_id AND sh.campaign_id = r.campaign_id
                LEFT OUTER JOIN LATERAL (
                    SELECT MAX(s.estimated_delivery_date) AS estimated_delivery
                    FROM Includes i
                    INNER JOIN Ships s ON s.item_id = i.item_id AND s.region_id = p.region_id
                    WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no) e ON TRUE
                WHERE (CAST(:status AS VARCHAR) IS NULL OR r.status = :status)
                  AND (CAST(:backerId AS INT) IS NULL OR r.backer_id = :backerId)
                  AND (CAST(:reportId AS INT) IS NULL OR r.report_id = :reportId)
                ORDER BY r.report_date DESC, r.report_id DESC
                """;
        return jdbc.query(sql, new MapSqlParameterSource()
                .addValue("status", status == null ? null : status.name())
                .addValue("backerId", backerId)
                .addValue("reportId", reportId), REPORT_MAPPER);
    }

    // A null note keeps the earlier one. 0 rows: another admin changed the status meanwhile.
    public int updateStatus(int reportId, ReportStatus from, ReportStatus to, String note, int adminId) {
        String sql = """
                UPDATE DeliveryReport
                SET status = :to, resolution_note = COALESCE(CAST(:note AS TEXT), resolution_note),
                    admin_id = :adminId, handled_date = CURRENT_TIMESTAMP
                WHERE report_id = :reportId AND status = :from
                """;
        return jdbc.update(sql, new MapSqlParameterSource()
                .addValue("reportId", reportId)
                .addValue("from", from.name())
                .addValue("to", to.name())
                .addValue("note", note)
                .addValue("adminId", adminId));
    }
}
