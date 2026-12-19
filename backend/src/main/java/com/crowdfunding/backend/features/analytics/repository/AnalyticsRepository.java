package com.crowdfunding.backend.features.analytics.repository;

import com.crowdfunding.backend.features.analytics.model.CampaignSummary;
import com.crowdfunding.backend.features.analytics.model.CreatorRecord;
import com.crowdfunding.backend.features.analytics.model.DailyTotal;
import com.crowdfunding.backend.features.analytics.model.ReferralTotal;
import com.crowdfunding.backend.features.analytics.model.TierTotal;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/** Read only: this feature owns no table. */
@Repository
public class AnalyticsRepository {

    private static final RowMapper<CreatorRecord> CREATOR_MAPPER = (rs, rowNum) -> new CreatorRecord(
            rs.getInt("creator_id"),
            rs.getString("creator_name"),
            rs.getInt("shipments"),
            rs.getInt("late_shipments"),
            rs.getBigDecimal("late_rate"),
            rs.getInt("confirmed_reports"),
            rs.getObject("reliability", Integer.class));

    private static final RowMapper<CampaignSummary> SUMMARY_MAPPER = (rs, rowNum) -> new CampaignSummary(
            rs.getInt("campaign_id"),
            rs.getInt("creator_id"),
            rs.getString("title"),
            rs.getString("status"),
            rs.getBigDecimal("funding_goal"),
            rs.getBigDecimal("current_amount"),
            rs.getInt("progress_pct"),
            rs.getInt("backer_count"),
            rs.getBigDecimal("average_pledge"),
            rs.getInt("referred_pledges"),
            rs.getBigDecimal("referred_amount"),
            rs.getBigDecimal("gross_amount"),
            rs.getBigDecimal("platform_fee"),
            rs.getBigDecimal("net_amount"),
            rs.getObject("payout_date", OffsetDateTime.class));

    private static final RowMapper<TierTotal> TIER_MAPPER = (rs, rowNum) -> new TierTotal(
            rs.getInt("tier_no"),
            rs.getString("title"),
            rs.getInt("backer_count"),
            rs.getBigDecimal("amount"));

    private static final RowMapper<DailyTotal> DAY_MAPPER = (rs, rowNum) -> new DailyTotal(
            rs.getObject("day", LocalDate.class),
            rs.getInt("pledge_count"),
            rs.getBigDecimal("amount"));

    private static final RowMapper<ReferralTotal> REFERRAL_MAPPER = (rs, rowNum) -> new ReferralTotal(
            rs.getInt("campaign_id"),
            rs.getString("title"),
            rs.getString("status"),
            rs.getInt("referred_pledges"),
            rs.getBigDecimal("referred_amount"),
            rs.getBigDecimal("earned_credit"),
            rs.getBigDecimal("pending_credit"));

    private final NamedParameterJdbcTemplate jdbc;

    public AnalyticsRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /*
     * reliability = 100 - late % - confirmed report %, at least 0. Both
     * percentages are of all the creator's shipments. A shipment is late if it
     * arrived after the estimated date, or has not arrived although that date
     * has passed. A null creatorId returns every creator, the least reliable first.
     */
    public List<CreatorRecord> findCreatorRecords(Integer creatorId) {
        String sql = """
                WITH shipment_stats AS (
                    SELECT c.creator_id, COUNT(*) AS shipments,
                           COUNT(*) FILTER (WHERE COALESCE(CAST(sh.delivered_at AS DATE), CURRENT_DATE)
                                                  > e.estimated_delivery) AS late_shipments
                    FROM Shipment sh
                    INNER JOIN Pledge p ON p.backer_id = sh.backer_id AND p.campaign_id = sh.campaign_id
                    INNER JOIN Campaign c ON c.campaign_id = sh.campaign_id
                    LEFT OUTER JOIN LATERAL (
                        SELECT MAX(s.estimated_delivery_date) AS estimated_delivery
                        FROM Includes i
                        INNER JOIN Ships s ON s.item_id = i.item_id AND s.region_id = p.region_id
                        WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no) e ON TRUE
                    GROUP BY c.creator_id
                ),
                report_stats AS (
                    SELECT c.creator_id, COUNT(*) AS confirmed_reports
                    FROM DeliveryReport r
                    INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
                    WHERE r.status = 'RESOLVED'
                    GROUP BY c.creator_id
                )
                SELECT cr.user_id AS creator_id, u.user_name AS creator_name,
                       COALESCE(ss.shipments, 0) AS shipments,
                       COALESCE(ss.late_shipments, 0) AS late_shipments,
                       ROUND(100.0 * ss.late_shipments / ss.shipments, 1) AS late_rate,
                       COALESCE(rs.confirmed_reports, 0) AS confirmed_reports,
                       CASE WHEN ss.shipments IS NOT NULL THEN
                           CAST(GREATEST(0, ROUND(100 - 100.0 * (ss.late_shipments
                               + COALESCE(rs.confirmed_reports, 0)) / ss.shipments)) AS INT)
                       END AS reliability
                FROM Creator cr
                INNER JOIN Users u ON u.user_id = cr.user_id
                LEFT OUTER JOIN shipment_stats ss ON ss.creator_id = cr.user_id
                LEFT OUTER JOIN report_stats rs ON rs.creator_id = cr.user_id
                WHERE CAST(:creatorId AS INT) IS NULL OR cr.user_id = :creatorId
                ORDER BY reliability NULLS LAST, u.user_name
                """;
        return jdbc.query(sql, new MapSqlParameterSource("creatorId", creatorId), CREATOR_MAPPER);
    }

    public Optional<CampaignSummary> findCampaignSummary(int campaignId) {
        String sql = """
                SELECT c.campaign_id, c.creator_id, c.title, c.status, c.funding_goal,
                       cp.current_amount, cp.progress_pct, cp.backer_count,
                       COALESCE(ROUND(cp.current_amount / NULLIF(cp.backer_count, 0), 2), 0) AS average_pledge,
                       rf.referred_pledges, rf.referred_amount,
                       po.gross_amount, po.platform_fee, po.gross_amount - po.platform_fee AS net_amount,
                       po.payout_date
                FROM Campaign c
                INNER JOIN CampaignProgress cp ON cp.campaign_id = c.campaign_id
                CROSS JOIN (SELECT COUNT(*) AS referred_pledges, COALESCE(SUM(p.amount), 0) AS referred_amount
                            FROM Referral r
                            INNER JOIN Pledge p ON p.backer_id = r.backer_id AND p.campaign_id = r.campaign_id
                            WHERE r.campaign_id = :campaignId) rf
                LEFT OUTER JOIN Payout po ON po.campaign_id = c.campaign_id
                WHERE c.campaign_id = :campaignId
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId), SUMMARY_MAPPER).stream().findFirst();
    }

    // Pledges are only refunded when the whole campaign ends without success, and
    // CampaignProgress still counts them then, so no status filter is needed here.
    public List<TierTotal> findTierTotals(int campaignId) {
        String sql = """
                SELECT t.tier_no, t.title, COUNT(p.backer_id) AS backer_count,
                       COALESCE(SUM(p.amount), 0) AS amount
                FROM RewardTier t
                LEFT OUTER JOIN Pledge p ON p.campaign_id = t.campaign_id AND p.tier_no = t.tier_no
                WHERE t.campaign_id = :campaignId
                GROUP BY t.tier_no, t.title
                ORDER BY t.tier_no
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId), TIER_MAPPER);
    }

    // Days without a pledge are left out.
    public List<DailyTotal> findDailyTotals(int campaignId) {
        String sql = """
                SELECT CAST(pledge_date AS DATE) AS day, COUNT(*) AS pledge_count, SUM(amount) AS amount
                FROM Pledge
                WHERE campaign_id = :campaignId
                GROUP BY CAST(pledge_date AS DATE)
                ORDER BY day
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId), DAY_MAPPER);
    }

    // Rounds per pledge, like DL3 step 5.
    public List<ReferralTotal> findReferralTotals(int memberId, BigDecimal referralRate) {
        String sql = """
                SELECT c.campaign_id, c.title, c.status, COUNT(*) AS referred_pledges,
                       SUM(p.amount) AS referred_amount,
                       COALESCE(SUM(ROUND(p.amount * :referralRate, 2))
                                FILTER (WHERE r.status = 'CREDITED'), 0) AS earned_credit,
                       COALESCE(SUM(ROUND(p.amount * :referralRate, 2))
                                FILTER (WHERE r.status = 'CONFIRMED' AND p.status = 'HELD'), 0) AS pending_credit
                FROM Referral r
                INNER JOIN Pledge p ON p.backer_id = r.backer_id AND p.campaign_id = r.campaign_id
                INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
                WHERE r.referrer_id = :memberId
                GROUP BY c.campaign_id, c.title, c.status
                ORDER BY c.campaign_id DESC
                """;
        return jdbc.query(sql, Map.of("memberId", memberId, "referralRate", referralRate), REFERRAL_MAPPER);
    }
}
