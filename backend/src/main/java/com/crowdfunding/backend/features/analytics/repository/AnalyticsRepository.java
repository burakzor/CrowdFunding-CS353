package com.crowdfunding.backend.features.analytics.repository;

import com.crowdfunding.backend.features.analytics.model.CampaignSummary;
import com.crowdfunding.backend.features.analytics.model.CategoryStats;
import com.crowdfunding.backend.features.analytics.model.CreatorRecord;
import com.crowdfunding.backend.features.analytics.model.DailyTotal;
import com.crowdfunding.backend.features.analytics.model.PlatformTotals;
import com.crowdfunding.backend.features.analytics.model.ReferralTotal;
import com.crowdfunding.backend.features.analytics.model.TierTotal;
import com.crowdfunding.backend.features.analytics.model.TopCreator;
import com.crowdfunding.backend.features.analytics.model.TopReferrer;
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
            rs.getInt("ended_campaigns"),
            rs.getInt("successful_campaigns"),
            rs.getBigDecimal("success_rate"),
            rs.getInt("deliveries"),
            rs.getInt("late_deliveries"),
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

    private static final RowMapper<PlatformTotals> PLATFORM_MAPPER = (rs, rowNum) -> new PlatformTotals(
            rs.getInt("ended_campaigns"),
            rs.getInt("successful_campaigns"),
            rs.getBigDecimal("success_rate"),
            rs.getInt("pledge_count"),
            rs.getBigDecimal("average_pledge"));

    private static final RowMapper<CategoryStats> CATEGORY_MAPPER = (rs, rowNum) -> new CategoryStats(
            rs.getInt("category_id"),
            rs.getString("category_name"),
            rs.getString("parent_name"),
            rs.getInt("ended_campaigns"),
            rs.getInt("successful_campaigns"),
            rs.getBigDecimal("success_rate"),
            rs.getInt("pledge_count"),
            rs.getBigDecimal("average_pledge"));

    private static final RowMapper<TopCreator> TOP_CREATOR_MAPPER = (rs, rowNum) -> new TopCreator(
            rs.getInt("creator_id"),
            rs.getString("creator_name"),
            rs.getInt("funded_campaigns"),
            rs.getInt("backer_count"),
            rs.getBigDecimal("raised"));

    private static final RowMapper<TopReferrer> TOP_REFERRER_MAPPER = (rs, rowNum) -> new TopReferrer(
            rs.getInt("referrer_id"),
            rs.getString("referrer_name"),
            rs.getInt("referred_pledges"),
            rs.getBigDecimal("referred_amount"),
            rs.getBigDecimal("earned_credit"));

    private final NamedParameterJdbcTemplate jdbc;

    public AnalyticsRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /*
     * reliability = success % - late % - confirmed report %, at least 0.
     * - success: SUCCESSFUL campaigns among those that ended, also by suspension.
     * - late and reports: of the physical rewards that are finished or overdue.
     *   Starting from the pledges also counts creators who never ship.
     * A null creatorId returns every creator, the least reliable first.
     */
    public List<CreatorRecord> findCreatorRecords(Integer creatorId) {
        String sql = """
                WITH campaign_stats AS (
                    SELECT creator_id, COUNT(*) AS ended_campaigns,
                           COUNT(*) FILTER (WHERE status = 'SUCCESSFUL') AS successful_campaigns
                    FROM Campaign
                    WHERE status IN ('SUCCESSFUL', 'FAILED', 'SUSPENDED')
                    GROUP BY creator_id
                ),
                delivery_stats AS (
                    SELECT c.creator_id, COUNT(*) AS deliveries,
                           COUNT(*) FILTER (WHERE sh.status IN ('LOST', 'RETURNED')
                               OR COALESCE(CAST(sh.delivered_at AS DATE), CURRENT_DATE)
                                  > e.estimated_delivery) AS late_deliveries
                    FROM Pledge p
                    INNER JOIN Campaign c ON c.campaign_id = p.campaign_id
                    INNER JOIN LATERAL (
                        SELECT MAX(s.estimated_delivery_date) AS estimated_delivery
                        FROM Includes i
                        INNER JOIN Ships s ON s.item_id = i.item_id AND s.region_id = p.region_id
                        WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no) e
                        ON e.estimated_delivery IS NOT NULL
                    LEFT OUTER JOIN Shipment sh ON sh.backer_id = p.backer_id AND sh.campaign_id = p.campaign_id
                    WHERE p.status = 'CAPTURED'
                      AND (sh.status IN ('DELIVERED', 'LOST', 'RETURNED') OR e.estimated_delivery < CURRENT_DATE)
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
                       COALESCE(cs.ended_campaigns, 0) AS ended_campaigns,
                       COALESCE(cs.successful_campaigns, 0) AS successful_campaigns,
                       ROUND(100.0 * cs.successful_campaigns / cs.ended_campaigns, 1) AS success_rate,
                       COALESCE(ds.deliveries, 0) AS deliveries,
                       COALESCE(ds.late_deliveries, 0) AS late_deliveries,
                       ROUND(100.0 * ds.late_deliveries / ds.deliveries, 1) AS late_rate,
                       COALESCE(rs.confirmed_reports, 0) AS confirmed_reports,
                       CASE WHEN cs.ended_campaigns IS NOT NULL THEN
                           CAST(GREATEST(0, ROUND(100.0 * cs.successful_campaigns / cs.ended_campaigns
                               - COALESCE(100.0 * (ds.late_deliveries + COALESCE(rs.confirmed_reports, 0))
                                          / ds.deliveries, 0))) AS INT)
                       END AS reliability
                FROM Creator cr
                INNER JOIN Users u ON u.user_id = cr.user_id
                LEFT OUTER JOIN campaign_stats cs ON cs.creator_id = cr.user_id
                LEFT OUTER JOIN delivery_stats ds ON ds.creator_id = cr.user_id
                LEFT OUTER JOIN report_stats rs ON rs.creator_id = cr.user_id
                WHERE CAST(:creatorId AS INT) IS NULL OR cr.user_id = :creatorId
                ORDER BY reliability NULLS LAST, u.user_name
                """;
        return jdbc.query(sql, new MapSqlParameterSource("creatorId", creatorId), CREATOR_MAPPER);
    }

    // Refunded pledges count too: they show what backers were willing to give.
    public PlatformTotals findPlatformTotals() {
        String sql = """
                SELECT cs.ended_campaigns, cs.successful_campaigns,
                       ROUND(100.0 * cs.successful_campaigns / NULLIF(cs.ended_campaigns, 0), 1) AS success_rate,
                       ps.pledge_count, ps.average_pledge
                FROM (SELECT COUNT(*) AS ended_campaigns,
                             COUNT(*) FILTER (WHERE status = 'SUCCESSFUL') AS successful_campaigns
                      FROM Campaign
                      WHERE status IN ('SUCCESSFUL', 'FAILED', 'SUSPENDED')) cs
                CROSS JOIN (SELECT COUNT(*) AS pledge_count, ROUND(AVG(amount), 2) AS average_pledge
                            FROM Pledge) ps
                """;
        return jdbc.queryForObject(sql, Map.of(), PLATFORM_MAPPER);
    }

    // Suspension notifications are written in the same transaction as the status change.
    // A legacy suspension without a timestamp only contributes to unfiltered totals.
    public List<CategoryStats> findCategoryStats(LocalDate from, LocalDate to) {
        String sql = """
                WITH RECURSIVE tree AS (
                    SELECT category_id AS root_id, category_id
                    FROM Category
                    UNION ALL
                    SELECT t.root_id, child.category_id
                    FROM tree t
                    INNER JOIN Category child ON child.parent_category_id = t.category_id
                ),
                ended AS (
                    SELECT c.category_id, c.status,
                           CASE WHEN c.status = 'SUSPENDED' THEN
                               (SELECT MIN(n.created_at) FROM Notification n
                                WHERE n.campaign_id = c.campaign_id AND n.type = 'CAMPAIGN_SUSPENDED')
                           ELSE c.deadline END AS ended_at
                    FROM Campaign c
                    WHERE c.status IN ('SUCCESSFUL', 'FAILED', 'SUSPENDED')
                ),
                campaign_stats AS (
                    SELECT t.root_id, COUNT(*) AS ended_campaigns,
                           COUNT(*) FILTER (WHERE c.status = 'SUCCESSFUL') AS successful_campaigns
                    FROM tree t
                    INNER JOIN ended c ON c.category_id = t.category_id
                    WHERE (CAST(:from AS DATE) IS NULL OR CAST(c.ended_at AS DATE) >= :from)
                      AND (CAST(:to AS DATE) IS NULL OR CAST(c.ended_at AS DATE) <= :to)
                    GROUP BY t.root_id
                ),
                pledge_stats AS (
                    SELECT t.root_id, COUNT(*) AS pledge_count, ROUND(AVG(p.amount), 2) AS average_pledge
                    FROM tree t
                    INNER JOIN Campaign c ON c.category_id = t.category_id
                    INNER JOIN Pledge p ON p.campaign_id = c.campaign_id
                    WHERE (CAST(:from AS DATE) IS NULL OR CAST(p.pledge_date AS DATE) >= :from)
                      AND (CAST(:to AS DATE) IS NULL OR CAST(p.pledge_date AS DATE) <= :to)
                    GROUP BY t.root_id
                )
                SELECT cat.category_id, cat.name AS category_name, parent.name AS parent_name,
                       COALESCE(cs.ended_campaigns, 0) AS ended_campaigns,
                       COALESCE(cs.successful_campaigns, 0) AS successful_campaigns,
                       ROUND(100.0 * cs.successful_campaigns / cs.ended_campaigns, 1) AS success_rate,
                       COALESCE(ps.pledge_count, 0) AS pledge_count, ps.average_pledge
                FROM Category cat
                LEFT OUTER JOIN Category parent ON parent.category_id = cat.parent_category_id
                LEFT OUTER JOIN campaign_stats cs ON cs.root_id = cat.category_id
                LEFT OUTER JOIN pledge_stats ps ON ps.root_id = cat.category_id
                ORDER BY success_rate DESC NULLS LAST, ended_campaigns DESC, cat.name
                """;
        return jdbc.query(sql, period(from, to), CATEGORY_MAPPER);
    }

    // By the money collected, in the period of the payout.
    public List<TopCreator> findTopCreators(LocalDate from, LocalDate to, int limit) {
        String sql = """
                SELECT c.creator_id, u.user_name AS creator_name, COUNT(*) AS funded_campaigns,
                       SUM(b.backer_count) AS backer_count, SUM(po.gross_amount) AS raised
                FROM Payout po
                INNER JOIN Campaign c ON c.campaign_id = po.campaign_id
                INNER JOIN Users u ON u.user_id = c.creator_id
                INNER JOIN CampaignProgress b ON b.campaign_id = c.campaign_id
                WHERE (CAST(:from AS DATE) IS NULL OR CAST(po.payout_date AS DATE) >= :from)
                  AND (CAST(:to AS DATE) IS NULL OR CAST(po.payout_date AS DATE) <= :to)
                GROUP BY c.creator_id, u.user_name
                ORDER BY raised DESC, u.user_name
                LIMIT :limit
                """;
        return jdbc.query(sql, period(from, to).addValue("limit", limit), TOP_CREATOR_MAPPER);
    }

    // By the amount referred. Refunded pledges brought nothing, so they do not count.
    public List<TopReferrer> findTopReferrers(LocalDate from, LocalDate to, int limit, BigDecimal referralRate) {
        String sql = """
                SELECT r.referrer_id, u.user_name AS referrer_name, COUNT(*) AS referred_pledges,
                       SUM(p.amount) AS referred_amount,
                       COALESCE(SUM(ROUND(p.amount * :referralRate, 2))
                                FILTER (WHERE r.status = 'CREDITED'), 0) AS earned_credit
                FROM Referral r
                INNER JOIN Pledge p ON p.backer_id = r.backer_id AND p.campaign_id = r.campaign_id
                INNER JOIN Users u ON u.user_id = r.referrer_id
                WHERE p.status IN ('HELD', 'CAPTURED')
                  AND (CAST(:from AS DATE) IS NULL OR CAST(r.referral_date AS DATE) >= :from)
                  AND (CAST(:to AS DATE) IS NULL OR CAST(r.referral_date AS DATE) <= :to)
                GROUP BY r.referrer_id, u.user_name
                ORDER BY referred_amount DESC, u.user_name
                LIMIT :limit
                """;
        return jdbc.query(sql, period(from, to).addValue("limit", limit)
                .addValue("referralRate", referralRate), TOP_REFERRER_MAPPER);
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
                                FILTER (WHERE r.status = 'CONFIRMED' AND p.status = 'HELD'
                                    AND c.creator_id <> r.referrer_id
                                    AND NOT EXISTS (SELECT 1 FROM TeamMember tm
                                                    WHERE tm.campaign_id = r.campaign_id
                                                      AND tm.member_id = r.referrer_id)), 0) AS pending_credit
                FROM Referral r
                INNER JOIN Pledge p ON p.backer_id = r.backer_id AND p.campaign_id = r.campaign_id
                INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
                WHERE r.referrer_id = :memberId
                GROUP BY c.campaign_id, c.title, c.status
                ORDER BY c.campaign_id DESC
                """;
        return jdbc.query(sql, Map.of("memberId", memberId, "referralRate", referralRate), REFERRAL_MAPPER);
    }

    private static MapSqlParameterSource period(LocalDate from, LocalDate to) {
        return new MapSqlParameterSource().addValue("from", from).addValue("to", to);
    }
}
