package com.crowdfunding.backend.features.fulfillment.repository;

import com.crowdfunding.backend.features.fulfillment.model.CampaignTeamAccess;
import com.crowdfunding.backend.features.fulfillment.model.Shipment;
import com.crowdfunding.backend.features.fulfillment.model.ShipmentStatus;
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
public class ShipmentRepository {

    private static final RowMapper<CampaignTeamAccess> ACCESS_MAPPER = (rs, rowNum) -> new CampaignTeamAccess(
            rs.getBoolean("on_team"),
            rs.getString("status"));

    private static final RowMapper<Shipment> SHIPMENT_MAPPER = (rs, rowNum) -> new Shipment(
            rs.getInt("shipment_id"),
            rs.getInt("campaign_id"),
            rs.getString("campaign_title"),
            rs.getInt("backer_id"),
            rs.getString("backer_name"),
            rs.getString("tier_title"),
            rs.getString("region_name"),
            rs.getString("carrier"),
            rs.getString("tracking_no"),
            rs.getObject("ship_date", LocalDate.class),
            rs.getObject("delivered_at", OffsetDateTime.class),
            ShipmentStatus.valueOf(rs.getString("status")),
            rs.getString("street"),
            rs.getString("city"),
            rs.getString("postal_code"),
            rs.getString("country"),
            rs.getObject("estimated_delivery", LocalDate.class),
            rs.getBoolean("late"));

    private final NamedParameterJdbcTemplate jdbc;

    public ShipmentRepository(NamedParameterJdbcTemplate jdbc) {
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

    // Only collected pledges with a physical item; pledges that have a shipment are skipped.
    public int insertMissing(int campaignId) {
        String sql = """
                INSERT INTO Shipment (backer_id, campaign_id, street, city, postal_code, country)
                SELECT p.backer_id, p.campaign_id, b.street, b.city, b.postal_code, b.country
                FROM Pledge p
                INNER JOIN Backer b ON b.user_id = p.backer_id
                WHERE p.campaign_id = :campaignId AND p.status = 'CAPTURED'
                  AND EXISTS (SELECT 1
                              FROM Includes i
                              INNER JOIN PhysicalItem pi ON pi.item_id = i.item_id
                              WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no)
                ON CONFLICT (backer_id, campaign_id) DO NOTHING
                """;
        return jdbc.update(sql, Map.of("campaignId", campaignId));
    }

    public List<Shipment> findByCampaign(int campaignId) {
        return find(campaignId, null, null);
    }

    public List<Shipment> findByBacker(int backerId) {
        return find(null, backerId, null);
    }

    public Optional<Shipment> findById(int shipmentId) {
        return find(null, null, shipmentId).stream().findFirst();
    }

    // A null filter is not applied.
    private List<Shipment> find(Integer campaignId, Integer backerId, Integer shipmentId) {
        String sql = """
                SELECT sh.shipment_id, sh.campaign_id, c.title AS campaign_title,
                       sh.backer_id, u.user_name AS backer_name, t.title AS tier_title, sr.region_name,
                       sh.carrier, sh.tracking_no, sh.ship_date, sh.delivered_at, sh.status,
                       sh.street, sh.city, sh.postal_code, sh.country, e.estimated_delivery,
                       COALESCE(COALESCE(CAST(sh.delivered_at AS DATE), CURRENT_DATE)
                                > e.estimated_delivery, FALSE) AS late
                FROM Shipment sh
                INNER JOIN Pledge p ON p.backer_id = sh.backer_id AND p.campaign_id = sh.campaign_id
                INNER JOIN Campaign c ON c.campaign_id = sh.campaign_id
                INNER JOIN Users u ON u.user_id = sh.backer_id
                INNER JOIN RewardTier t ON t.campaign_id = p.campaign_id AND t.tier_no = p.tier_no
                INNER JOIN ShippingRegion sr ON sr.region_id = p.region_id
                LEFT OUTER JOIN LATERAL (
                    SELECT MAX(s.estimated_delivery_date) AS estimated_delivery
                    FROM Includes i
                    INNER JOIN Ships s ON s.item_id = i.item_id AND s.region_id = p.region_id
                    WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no) e ON TRUE
                WHERE (CAST(:campaignId AS INT) IS NULL OR sh.campaign_id = :campaignId)
                  AND (CAST(:backerId AS INT) IS NULL OR sh.backer_id = :backerId)
                  AND (CAST(:shipmentId AS INT) IS NULL OR sh.shipment_id = :shipmentId)
                ORDER BY sh.shipment_id
                """;
        return jdbc.query(sql, new MapSqlParameterSource()
                .addValue("campaignId", campaignId)
                .addValue("backerId", backerId)
                .addValue("shipmentId", shipmentId), SHIPMENT_MAPPER);
    }

    // The address was copied when the shipment was created; this fills it in if the backer had none then.
    public void fillMissingAddress(int shipmentId) {
        String sql = """
                UPDATE Shipment sh
                SET street = b.street, city = b.city, postal_code = b.postal_code, country = b.country
                FROM Backer b
                WHERE sh.shipment_id = :shipmentId AND b.user_id = sh.backer_id
                  AND sh.street IS NULL
                """;
        jdbc.update(sql, Map.of("shipmentId", shipmentId));
    }

    // 0 rows: it is no longer PREPARING.
    public int markShipped(int shipmentId, String carrier, String trackingNo) {
        String sql = """
                UPDATE Shipment
                SET status = 'SHIPPED', ship_date = CAST(CURRENT_TIMESTAMP AT TIME ZONE 'UTC' AS DATE),
                    carrier = :carrier, tracking_no = :trackingNo
                WHERE shipment_id = :shipmentId AND status = 'PREPARING'
                """;
        return jdbc.update(sql, new MapSqlParameterSource()
                .addValue("shipmentId", shipmentId)
                .addValue("carrier", carrier)
                .addValue("trackingNo", trackingNo));
    }

    // DELIVERED, LOST or RETURNED. 0 rows: it is no longer SHIPPED.
    public int finish(int shipmentId, ShipmentStatus status) {
        String sql = """
                UPDATE Shipment
                SET status = :status,
                    delivered_at = CASE WHEN :status = 'DELIVERED' THEN CURRENT_TIMESTAMP END
                WHERE shipment_id = :shipmentId AND status = 'SHIPPED'
                """;
        return jdbc.update(sql, Map.of("shipmentId", shipmentId, "status", status.name()));
    }
}
