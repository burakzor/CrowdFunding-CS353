package com.crowdfunding.backend.features.pledge.repository;

import com.crowdfunding.backend.features.pledge.model.CampaignTotals;
import com.crowdfunding.backend.features.pledge.model.Pledge;
import com.crowdfunding.backend.features.pledge.model.PledgeDownload;
import com.crowdfunding.backend.features.pledge.model.PledgeValidation;
import com.crowdfunding.backend.features.pledge.model.Referrer;
import com.crowdfunding.backend.features.pledge.model.ShippingDestination;
import com.crowdfunding.backend.features.pledge.model.ShippingOption;
import com.crowdfunding.backend.features.pledge.model.UnlockedGoal;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class PledgeRepository {

    private static final RowMapper<ShippingOption> SHIPPING_OPTION_MAPPER = (rs, rowNum) -> new ShippingOption(
            rs.getInt("region_id"),
            rs.getString("region_name"),
            rs.getBigDecimal("shipping_cost"));

    private static final RowMapper<PledgeValidation> VALIDATION_MAPPER = (rs, rowNum) -> new PledgeValidation(
            rs.getBoolean("campaign_is_live"),
            rs.getBoolean("tier_ships_to_region") && (rs.getString("shipping_country") == null
                    || ShippingDestination.matches(rs.getString("shipping_country"), rs.getString("region_name"))),
            rs.getBoolean("has_address_if_physical"),
            rs.getBoolean("amount_covers_min_plus_shipping"),
            rs.getBoolean("tier_not_sold_out"),
            rs.getBoolean("not_owner_or_team"),
            rs.getBoolean("no_existing_pledge"),
            rs.getBoolean("enough_balance"));

    private static final RowMapper<Referrer> REFERRER_MAPPER = (rs, rowNum) -> new Referrer(
            rs.getInt("referrer_id"),
            rs.getString("referrer_name"));

    private static final RowMapper<Pledge> PLEDGE_MAPPER = (rs, rowNum) -> new Pledge(
            rs.getInt("campaign_id"),
            rs.getString("campaign_title"),
            rs.getString("campaign_status"),
            rs.getObject("deadline", OffsetDateTime.class),
            rs.getInt("tier_no"),
            rs.getString("tier_title"),
            rs.getInt("region_id"),
            rs.getString("region_name"),
            rs.getBigDecimal("amount"),
            rs.getObject("pledge_date", OffsetDateTime.class),
            rs.getString("status"),
            rs.getString("referrer_name"));

    private static final RowMapper<CampaignTotals> TOTALS_MAPPER = (rs, rowNum) -> new CampaignTotals(
            rs.getBigDecimal("current_amount"),
            rs.getInt("backer_count"),
            rs.getInt("progress_pct"));

    private static final RowMapper<UnlockedGoal> UNLOCKED_GOAL_MAPPER = (rs, rowNum) -> new UnlockedGoal(
            rs.getInt("goal_no"),
            rs.getString("description"),
            rs.getBigDecimal("target_amount"),
            rs.getObject("unlocked_at", OffsetDateTime.class));

    private static final RowMapper<PledgeDownload> DOWNLOAD_MAPPER = (rs, rowNum) -> new PledgeDownload(
            rs.getInt("campaign_id"),
            rs.getString("name"),
            rs.getString("link"));

    private final NamedParameterJdbcTemplate jdbc;

    public PledgeRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // S1 lists every region for a tier without physical items, so an unknown tier must be ruled out first.
    public boolean publicTierExists(int campaignId, int tierNo) {
        String sql = """
                SELECT EXISTS (SELECT 1
                               FROM RewardTier t
                               INNER JOIN Campaign c ON c.campaign_id = t.campaign_id
                               WHERE t.campaign_id = :campaignId AND t.tier_no = :tierNo
                                 AND c.status IN ('LIVE', 'SUCCESSFUL', 'FAILED', 'SUSPENDED'))
                """;
        return jdbc.queryForObject(sql, Map.of("campaignId", campaignId, "tierNo", tierNo), Boolean.class);
    }

    // S1.
    public List<ShippingOption> findShippingOptions(int campaignId, int tierNo) {
        String sql = """
                SELECT r.region_id, r.region_name,
                       (SELECT COALESCE(SUM(s.cost * i.quantity), 0)
                        FROM Includes i
                        INNER JOIN Ships s ON s.item_id = i.item_id
                            AND s.region_id = r.region_id
                        WHERE i.campaign_id = :campaignId AND i.tier_no = :tierNo) AS shipping_cost
                FROM ShippingRegion r
                WHERE NOT EXISTS (
                    SELECT p.item_id
                    FROM Includes i
                    INNER JOIN PhysicalItem p ON p.item_id = i.item_id
                    WHERE i.campaign_id = :campaignId AND i.tier_no = :tierNo
                      AND NOT EXISTS (SELECT s.item_id
                                      FROM Ships s
                                      WHERE s.item_id = p.item_id
                                        AND s.region_id = r.region_id))
                ORDER BY r.region_name
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId, "tierNo", tierNo), SHIPPING_OPTION_MAPPER);
    }

    // S2.
    public boolean isActiveBacker(int backerId) {
        String sql = """
                SELECT EXISTS (SELECT 1
                               FROM Backer b
                               INNER JOIN Users u ON u.user_id = b.user_id
                               WHERE b.user_id = :backerId AND u.account_status = 'ACTIVE')
                """;
        return jdbc.queryForObject(sql, Map.of("backerId", backerId), Boolean.class);
    }

    /*
     * S3. The join with ShippingRegion is an addition: a tier with only digital
     * items would otherwise pass with a region that does not exist.
     * has_address_if_physical is an addition too: the shipment copies the backer's address.
     * Digital tiers have no shipping country. A missing physical address fails its own check.
     * No row: the campaign, tier or region does not exist.
     */
    public Optional<PledgeValidation> validate(int backerId, int campaignId, int tierNo, int regionId,
                                               BigDecimal amount) {
        String sql = """
                SELECT
                    (c.status = 'LIVE' AND c.deadline > CURRENT_TIMESTAMP) AS campaign_is_live,
                    NOT EXISTS (SELECT 1
                                FROM Includes inc
                                INNER JOIN PhysicalItem pi ON pi.item_id = inc.item_id
                                WHERE inc.campaign_id = :campaignId AND inc.tier_no = :tierNo
                                  AND NOT EXISTS (SELECT 1 FROM Ships s
                                                  WHERE s.item_id = inc.item_id
                                                    AND s.region_id = :regionId))
                        AS tier_ships_to_region,
                    r.region_name,
                    CASE WHEN physical.required THEN b.country END AS shipping_country,
                    (NOT physical.required OR b.street IS NOT NULL) AS has_address_if_physical,
                    :amount >= t.min_amount
                        + COALESCE((SELECT SUM(s.cost * inc.quantity)
                                    FROM Includes inc
                                    INNER JOIN Ships s ON s.item_id = inc.item_id
                                        AND s.region_id = :regionId
                                    WHERE inc.campaign_id = :campaignId AND inc.tier_no = :tierNo), 0)
                        AS amount_covers_min_plus_shipping,
                    (t.quantity_limit IS NULL
                        OR t.quantity_limit > (SELECT COUNT(*) FROM Pledge p
                                               WHERE p.campaign_id = t.campaign_id
                                                 AND p.tier_no = t.tier_no
                                                 AND p.status IN ('HELD', 'CAPTURED')))
                        AS tier_not_sold_out,
                    (c.creator_id <> :backerId
                        AND NOT EXISTS (SELECT 1 FROM TeamMember tm
                                        WHERE tm.campaign_id = c.campaign_id
                                          AND tm.member_id = :backerId)) AS not_owner_or_team,
                    NOT EXISTS (SELECT 1 FROM Pledge p
                                WHERE p.backer_id = :backerId AND p.campaign_id = :campaignId)
                        AS no_existing_pledge,
                    w.balance >= :amount AS enough_balance
                FROM Campaign c
                INNER JOIN RewardTier t ON t.campaign_id = c.campaign_id AND t.tier_no = :tierNo
                INNER JOIN ShippingRegion r ON r.region_id = :regionId
                INNER JOIN Wallet w ON w.member_id = :backerId
                INNER JOIN Backer b ON b.user_id = :backerId
                CROSS JOIN (SELECT EXISTS (
                    SELECT 1 FROM Includes inc
                    INNER JOIN PhysicalItem pi ON pi.item_id = inc.item_id
                    WHERE inc.campaign_id = :campaignId AND inc.tier_no = :tierNo
                ) AS required) physical
                WHERE c.campaign_id = :campaignId
                """;
        return jdbc.query(sql, Map.of("backerId", backerId, "campaignId", campaignId, "tierNo", tierNo,
                "regionId", regionId, "amount", amount), VALIDATION_MAPPER).stream().findFirst();
    }

    // Hold the address stable until the new pledge is visible to address updates.
    public void lockAddress(int backerId) {
        String sql = """
                SELECT user_id FROM Backer WHERE user_id = :backerId FOR SHARE
                """;
        jdbc.queryForList(sql, Map.of("backerId", backerId), Integer.class);
    }

    // RF1. No row: the pledge continues without a referral.
    public Optional<Referrer> findReferrer(int backerId, int referrerId, Integer campaignId) {
        String sql = """
                SELECT m.user_id AS referrer_id, u.user_name AS referrer_name
                FROM Member m
                INNER JOIN Users u ON u.user_id = m.user_id
                WHERE m.user_id = :referrerId
                  AND m.user_id <> :backerId
                  AND (CAST(:campaignId AS INT) IS NULL OR EXISTS (
                      SELECT 1 FROM Campaign c
                      WHERE c.campaign_id = :campaignId AND c.creator_id <> m.user_id
                        AND NOT EXISTS (SELECT 1 FROM TeamMember tm
                                        WHERE tm.campaign_id = c.campaign_id AND tm.member_id = m.user_id)))
                  AND u.account_status = 'ACTIVE'
                """;
        var params = new MapSqlParameterSource("backerId", backerId)
                .addValue("referrerId", referrerId).addValue("campaignId", campaignId);
        return jdbc.query(sql, params, REFERRER_MAPPER).stream().findFirst();
    }

    // P2 step 0a: the campaign cannot leave LIVE until the pledge commits. The report uses FOR SHARE, but
    // then two pledges at the same time do not see each other's amount and can miss a stretch goal.
    public void lockCampaignForPledge(int campaignId) {
        String sql = """
                SELECT campaign_id FROM Campaign WHERE campaign_id = :campaignId FOR UPDATE
                """;
        jdbc.queryForList(sql, Map.of("campaignId", campaignId), Integer.class);
    }

    // P2 step 0b: two backers cannot take the last unit of a tier.
    public void lockTier(int campaignId, int tierNo) {
        String sql = """
                SELECT tier_no FROM RewardTier
                WHERE campaign_id = :campaignId AND tier_no = :tierNo
                FOR UPDATE
                """;
        jdbc.queryForList(sql, Map.of("campaignId", campaignId, "tierNo", tierNo), Integer.class);
    }

    // P2 step 1. Trigger T1 runs here.
    public void insertPledge(int backerId, int campaignId, int tierNo, int regionId, BigDecimal amount) {
        String sql = """
                INSERT INTO Pledge (backer_id, campaign_id, tier_no, region_id, amount)
                VALUES (:backerId, :campaignId, :tierNo, :regionId, :amount)
                """;
        jdbc.update(sql, Map.of("backerId", backerId, "campaignId", campaignId, "tierNo", tierNo,
                "regionId", regionId, "amount", amount));
    }

    // P2 step 2.
    public void insertReferral(int backerId, int campaignId, int referrerId) {
        String sql = """
                INSERT INTO Referral (backer_id, campaign_id, referrer_id)
                VALUES (:backerId, :campaignId, :referrerId)
                """;
        jdbc.update(sql, Map.of("backerId", backerId, "campaignId", campaignId, "referrerId", referrerId));
    }

    public List<Pledge> findByBacker(int backerId) {
        String sql = """
                SELECT p.campaign_id, c.title AS campaign_title, c.status AS campaign_status, c.deadline,
                       p.tier_no, t.title AS tier_title, p.region_id, sr.region_name,
                       p.amount, p.pledge_date, p.status, ru.user_name AS referrer_name
                FROM Pledge p
                INNER JOIN Campaign c ON c.campaign_id = p.campaign_id
                INNER JOIN RewardTier t ON t.campaign_id = p.campaign_id AND t.tier_no = p.tier_no
                INNER JOIN ShippingRegion sr ON sr.region_id = p.region_id
                LEFT OUTER JOIN Referral r ON r.backer_id = p.backer_id AND r.campaign_id = p.campaign_id
                LEFT OUTER JOIN Users ru ON ru.user_id = r.referrer_id
                WHERE p.backer_id = :backerId
                ORDER BY p.pledge_date DESC, p.campaign_id DESC
                """;
        return jdbc.query(sql, Map.of("backerId", backerId), PLEDGE_MAPPER);
    }

    public Optional<Pledge> findOne(int backerId, int campaignId) {
        String sql = """
                SELECT p.campaign_id, c.title AS campaign_title, c.status AS campaign_status, c.deadline,
                       p.tier_no, t.title AS tier_title, p.region_id, sr.region_name,
                       p.amount, p.pledge_date, p.status, ru.user_name AS referrer_name
                FROM Pledge p
                INNER JOIN Campaign c ON c.campaign_id = p.campaign_id
                INNER JOIN RewardTier t ON t.campaign_id = p.campaign_id AND t.tier_no = p.tier_no
                INNER JOIN ShippingRegion sr ON sr.region_id = p.region_id
                LEFT OUTER JOIN Referral r ON r.backer_id = p.backer_id AND r.campaign_id = p.campaign_id
                LEFT OUTER JOIN Users ru ON ru.user_id = r.referrer_id
                WHERE p.backer_id = :backerId AND p.campaign_id = :campaignId
                """;
        return jdbc.query(sql, Map.of("backerId", backerId, "campaignId", campaignId), PLEDGE_MAPPER)
                .stream().findFirst();
    }

    // P3.
    // Only collected pledges give access to the links. Null campaignId: every campaign.
    public List<PledgeDownload> findDownloads(int backerId, Integer campaignId) {
        String sql = """
                SELECT p.campaign_id, ri.name, d.link
                FROM Pledge p
                INNER JOIN Includes i ON i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no
                INNER JOIN RewardItem ri ON ri.item_id = i.item_id
                INNER JOIN DigitalItem d ON d.item_id = i.item_id
                WHERE p.backer_id = :backerId AND p.status = 'CAPTURED'
                  AND (CAST(:campaignId AS INT) IS NULL OR p.campaign_id = :campaignId)
                ORDER BY p.campaign_id, ri.name
                """;
        return jdbc.query(sql, new MapSqlParameterSource()
                .addValue("backerId", backerId)
                .addValue("campaignId", campaignId), DOWNLOAD_MAPPER);
    }

    public CampaignTotals findTotals(int campaignId) {
        String sql = """
                SELECT current_amount, backer_count, progress_pct
                FROM CampaignProgress
                WHERE campaign_id = :campaignId
                """;
        return jdbc.queryForObject(sql, Map.of("campaignId", campaignId), TOTALS_MAPPER);
    }

    // P4. Null: unlimited tier.
    public Integer findRemainingQuantity(int campaignId, int tierNo) {
        String sql = """
                SELECT t.quantity_limit - COUNT(p.backer_id) AS remaining_quantity
                FROM RewardTier t
                LEFT OUTER JOIN Pledge p ON p.campaign_id = t.campaign_id
                    AND p.tier_no = t.tier_no
                    AND p.status IN ('HELD', 'CAPTURED')
                WHERE t.campaign_id = :campaignId AND t.tier_no = :tierNo
                GROUP BY t.campaign_id, t.tier_no
                """;
        return jdbc.queryForObject(sql, Map.of("campaignId", campaignId, "tierNo", tierNo), Integer.class);
    }

    // P5.
    public List<UnlockedGoal> findUnlockedGoals(int campaignId) {
        String sql = """
                SELECT goal_no, description, target_amount, unlocked_at
                FROM StretchGoal
                WHERE campaign_id = :campaignId AND unlocked_at IS NOT NULL
                ORDER BY target_amount
                """;
        return jdbc.query(sql, Map.of("campaignId", campaignId), UNLOCKED_GOAL_MAPPER);
    }

    // The campaigns of DL1 and DL2 together; reachedGoal tells them apart once the campaign is locked.
    public List<Integer> findOverdueCampaignIds() {
        String sql = """
                SELECT campaign_id
                FROM Campaign
                WHERE status = 'LIVE' AND deadline <= CURRENT_TIMESTAMP
                ORDER BY deadline
                """;
        return jdbc.queryForList(sql, Map.of(), Integer.class);
    }

    // Waits for pledges in progress (P2 step 0a). False: the campaign is already settled.
    public boolean lockOverdueCampaign(int campaignId) {
        String sql = """
                SELECT campaign_id
                FROM Campaign
                WHERE campaign_id = :campaignId
                  AND status = 'LIVE' AND deadline <= CURRENT_TIMESTAMP
                FOR UPDATE
                """;
        return !jdbc.queryForList(sql, Map.of("campaignId", campaignId), Integer.class).isEmpty();
    }

    // The goal comparison of DL1 and DL2. A campaign without pledges is not funded.
    public boolean reachedGoal(int campaignId) {
        String sql = """
                SELECT COALESCE(SUM(p.amount), 0) >= c.funding_goal
                FROM Campaign c
                LEFT OUTER JOIN Pledge p ON p.campaign_id = c.campaign_id AND p.status = 'HELD'
                WHERE c.campaign_id = :campaignId
                GROUP BY c.campaign_id, c.funding_goal
                """;
        return jdbc.queryForObject(sql, Map.of("campaignId", campaignId), Boolean.class);
    }

    // DL3 step 2.
    public void insertPayout(int campaignId, BigDecimal feeRate) {
        String sql = """
                INSERT INTO Payout (campaign_id, gross_amount, platform_fee)
                SELECT campaign_id, SUM(amount), ROUND(SUM(amount) * :feeRate, 2)
                FROM Pledge
                WHERE campaign_id = :campaignId AND status = 'HELD'
                GROUP BY campaign_id
                """;
        jdbc.update(sql, Map.of("campaignId", campaignId, "feeRate", feeRate));
    }

    // DL3 step 8.
    public void markReferralsCredited(int campaignId) {
        String sql = """
                UPDATE Referral r SET status = 'CREDITED'
                FROM Campaign c, Pledge p
                WHERE r.campaign_id = :campaignId AND r.status = 'CONFIRMED'
                  AND c.campaign_id = r.campaign_id AND c.creator_id <> r.referrer_id
                  AND p.campaign_id = r.campaign_id AND p.backer_id = r.backer_id AND p.status = 'HELD'
                  AND NOT EXISTS (SELECT 1 FROM TeamMember tm
                                  WHERE tm.campaign_id = r.campaign_id AND tm.member_id = r.referrer_id)
                """;
        jdbc.update(sql, Map.of("campaignId", campaignId));
    }

    // DL3 step 8.
    public void markCaptured(int campaignId) {
        String sql = """
                UPDATE Pledge SET status = 'CAPTURED'
                WHERE campaign_id = :campaignId AND status = 'HELD'
                """;
        jdbc.update(sql, Map.of("campaignId", campaignId));
    }

    // DL4 step 5.
    public int markRefunded(int campaignId) {
        String sql = """
                UPDATE Pledge SET status = 'REFUNDED'
                WHERE campaign_id = :campaignId AND status = 'HELD'
                """;
        return jdbc.update(sql, Map.of("campaignId", campaignId));
    }
}
