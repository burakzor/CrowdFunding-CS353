package com.crowdfunding.backend.features.pledge;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.features.pledge.service.DeadlineService;
import com.crowdfunding.backend.features.wallet.dto.response.WalletResponse;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import com.crowdfunding.backend.security.AuthUser;
import java.math.BigDecimal;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/**
 * P2, DL3, DL4 and the shared release, together with the real campaign feature.
 * Runs on a database filled with seed.sql; every test rolls back.
 */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class PledgeFlowTests {

    private static final int DENIZ = 2;
    private static final int MERT = 3;
    private static final int ELIF = 4;
    private static final int CAN = 5;
    private static final int ZEYNEP = 6;
    private static final int LAMP = 1;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private DeadlineService deadlineService;

    @Autowired
    private WalletService walletService;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    private int newBacker;

    @BeforeEach
    void setUp() {
        newBacker = jdbc.queryForObject("""
                INSERT INTO Users (full_name, user_name, user_email, password)
                VALUES ('New Backer', 'newbacker', 'newbacker@example.com', 'x')
                RETURNING user_id
                """, Map.of(), Integer.class);
        Map<String, Integer> id = Map.of("id", newBacker);
        jdbc.update("INSERT INTO Member (user_id) VALUES (:id)", id);
        jdbc.update("""
                INSERT INTO Backer (user_id, street, city, postal_code, country)
                VALUES (:id, 'Ataturk Cd. 1', 'Ankara', '06800', 'Turkey')
                """, id);
        jdbc.update("INSERT INTO Wallet (member_id, balance) VALUES (:id, 100.00)", id);
    }

    @Test
    void confirmsPledgeHoldsMoneyAndUnlocksGoals() throws Exception {
        // 130 is pledged already, so 9900 more crosses the first goal only.
        jdbc.update("UPDATE Wallet SET balance = 9940 WHERE member_id = :id", Map.of("id", newBacker));
        jdbc.update("UPDATE StretchGoal SET target_amount = 10030 WHERE campaign_id = 1 AND goal_no = 1", Map.of());

        confirm("{\"campaignId\": 1, \"tierNo\": 1, \"regionId\": 1, \"amount\": 9900, \"referrerId\": 4}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.pledge.status").value("HELD"))
                .andExpect(jsonPath("$.pledge.tierTitle").value("Early Bird"))
                .andExpect(jsonPath("$.pledge.regionName").value("Turkey"))
                .andExpect(jsonPath("$.pledge.referrerName").value("elif"))
                .andExpect(jsonPath("$.currentAmount").value(10030.00))
                .andExpect(jsonPath("$.backerCount").value(4))
                .andExpect(jsonPath("$.progressPct").value(100))
                .andExpect(jsonPath("$.remainingQuantity").value(97))
                .andExpect(jsonPath("$.unlockedStretchGoals.length()").value(1));
        assertWallet(newBacker, "40.00", "9900.00");
    }

    @ParameterizedTest
    @ValueSource(ints = {DENIZ, MERT})
    void ignoresCampaignInsidersOnConfirmation(int referrerId) throws Exception {
        confirm("""
                {"campaignId":1,"tierNo":2,"regionId":1,"amount":10,"referrerId":%d}
                """.formatted(referrerId))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.pledge.referrerName").doesNotExist());
    }

    @Test
    void rechecksTheTeamAtSettlement() {
        int campaignId = insertOverdueCampaign("110.00");
        jdbc.update("INSERT INTO TeamMember (campaign_id, member_id, role) VALUES (:id, 4, 'MANAGER')",
                Map.of("id", campaignId));
        deadlineService.settle(campaignId);
        assertWallet(ELIF, "697.00", "103.00");
        assertThat(count("Referral", campaignId, "CREDITED")).isZero();
    }

    @Test
    void largeProgressIsCappedWithoutChangingMoney() throws Exception {
        int campaignId = jdbc.queryForObject("""
                INSERT INTO Campaign (creator_id, category_id, admin_id, title, description, funding_goal,
                                      start_date, deadline, status, decision, review_date)
                VALUES (2, 2, 1, 'Tiny goal', 'Progress test', 0.01, CURRENT_TIMESTAMP,
                        CURRENT_TIMESTAMP + INTERVAL '1 day', 'LIVE', 'APPROVED', CURRENT_TIMESTAMP)
                RETURNING campaign_id
                """, Map.of(), Integer.class);
        Map<String, Integer> campaign = Map.of("id", campaignId);
        jdbc.update("INSERT INTO RewardTier (campaign_id, tier_no, title, min_amount) VALUES (:id, 1, 'T', 1)",
                campaign);
        jdbc.update("""
                WITH item AS (
                    INSERT INTO RewardItem (campaign_id, name) VALUES (:id, 'Book') RETURNING item_id
                ), digital AS (
                    INSERT INTO DigitalItem (item_id, link) SELECT item_id, 'https://example.com/book' FROM item
                )
                INSERT INTO Includes (campaign_id, tier_no, item_id, quantity) SELECT :id, 1, item_id, 1 FROM item
                """, campaign);
        jdbc.update("UPDATE Wallet SET balance = 3000000 WHERE member_id = :id", Map.of("id", newBacker));
        confirm("""
                {"campaignId":%d,"tierNo":1,"regionId":1,"amount":3000000}
                """.formatted(campaignId)).andExpect(status().isCreated())
                .andExpect(jsonPath("$.currentAmount").value(3000000.0))
                .andExpect(jsonPath("$.progressPct").value(Integer.MAX_VALUE));
    }

    @Test
    void invalidReferrerDoesNotStopThePledge() throws Exception {
        confirm("{\"campaignId\": 1, \"tierNo\": 2, \"regionId\": 4, \"amount\": 10, \"referrerId\": 9999}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.pledge.referrerName").doesNotExist())
                .andExpect(jsonPath("$.remainingQuantity").doesNotExist());
    }

    @Test
    void refusesBrokenRuleWithItsCode() throws Exception {
        confirm("{\"campaignId\": 1, \"tierNo\": 1, \"regionId\": 1, \"amount\": 54.99}")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("AMOUNT_TOO_LOW"));
        assertWallet(newBacker, "100.00", "0.00");
    }

    @Test
    void refusesPhysicalRewardWithoutAnAddress() throws Exception {
        jdbc.update("""
                UPDATE Backer SET street = NULL, city = NULL, postal_code = NULL, country = NULL
                WHERE user_id = :id
                """, Map.of("id", newBacker));
        confirm("{\"campaignId\": 1, \"tierNo\": 1, \"regionId\": 1, \"amount\": 60}")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("SHIPPING_ADDRESS_REQUIRED"));
        assertWallet(newBacker, "100.00", "0.00");
        // The digital tier needs no address.
        confirm("{\"campaignId\": 1, \"tierNo\": 2, \"regionId\": 1, \"amount\": 10}")
                .andExpect(status().isCreated());
    }

    @Test
    void pendingPhysicalRewardsRequireAnAddressInTheSameRegion() throws Exception {
        mvc.perform(put("/api/me/address").with(member(ELIF)).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("SHIPPING_ADDRESS_REQUIRED"));
    }

    @Test
    void cannotSwitchCountriesToBypassShipping() throws Exception {
        mvc.perform(put("/api/me/address").with(member(ELIF)).contentType(MediaType.APPLICATION_JSON).content("""
                {"street":"Main Street","city":"Paris","postalCode":"75001","country":"France"}
                """)).andExpect(status().isUnprocessableContent());
    }

    @Test
    void capturedPhysicalPledgeWithoutShipmentStillNeedsAnAddress() throws Exception {
        jdbc.update("UPDATE Pledge SET status = 'REFUNDED' WHERE backer_id = 4 AND status = 'HELD'", Map.of());
        jdbc.update("DELETE FROM Shipment WHERE backer_id = 4 AND campaign_id = 5", Map.of());
        mvc.perform(put("/api/me/address").with(member(ELIF)).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnprocessableContent());
    }

    @Test
    void shippedAndRefundedPledgesDoNotBlockClearingAnAddress() throws Exception {
        jdbc.update("UPDATE Pledge SET status = 'REFUNDED' WHERE backer_id = 4 AND status = 'HELD'", Map.of());
        mvc.perform(put("/api/me/address").with(member(ELIF)).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isOk());
    }

    @Test
    void listsOnlyOwnPledges() throws Exception {
        mvc.perform(get("/api/pledges").with(member(ELIF)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].campaignId").value(1))
                .andExpect(jsonPath("$[2].status").value("CAPTURED"));
        mvc.perform(get("/api/pledges/1").with(member(ELIF)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.amount").value(55.00));
        mvc.perform(get("/api/pledges/1").with(member(newBacker)))
                .andExpect(status().isNotFound());
    }

    @Test
    void downloadLinksAppearOnceThePledgeIsCollected() throws Exception {
        mvc.perform(get("/api/pledges").with(member(ELIF)))
                .andExpect(jsonPath("$[0].campaignId").value(1))
                .andExpect(jsonPath("$[0].downloads.length()").value(0)) // Still held.
                .andExpect(jsonPath("$[2].downloads.length()").value(1));
        mvc.perform(get("/api/pledges/5").with(member(ELIF)))
                .andExpect(jsonPath("$.downloads[0].name").value("Lifetime License"))
                .andExpect(jsonPath("$.downloads[0].link").value("https://example.com/downloads/focus-timer"));
    }

    @Test
    void tiersRejectUnknownRegionsEvenForDigitalRewards() throws Exception {
        mvc.perform(get("/api/campaigns/1/tiers")).andExpect(status().isOk());
        mvc.perform(get("/api/campaigns/1/tiers").param("regionId", "1")).andExpect(status().isOk());
        for (String region : new String[]{"99999", "0", "-1"}) {
            mvc.perform(get("/api/campaigns/1/tiers").param("regionId", region))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.code").value("SHIPPING_REGION_NOT_FOUND"));
        }
    }

    @Test
    void tierMinimumPlusShippingMustFitOnePledgeInEveryDestination() throws Exception {
        int itemId = jdbc.queryForObject("""
                INSERT INTO RewardItem (campaign_id, name) VALUES (3, 'Box') RETURNING item_id
                """, Map.of(), Integer.class);
        jdbc.update("INSERT INTO PhysicalItem (item_id, weight) VALUES (:id, 1)", Map.of("id", itemId));
        jdbc.update("""
                INSERT INTO Ships (item_id, region_id, cost, estimated_delivery_date)
                VALUES (:id, 1, 0, CURRENT_DATE + 60), (:id, 2, 0.01, CURRENT_DATE + 60)
                """, Map.of("id", itemId));
        String tier = """
                {"title":"Box","minAmount":%s,"items":[{"itemId":%d,"quantity":2}]}
                """;
        mvc.perform(post("/api/campaigns/3/tiers").with(member(DENIZ)).contentType(MediaType.APPLICATION_JSON)
                        .content(tier.formatted("9999999999.97", itemId)))
                .andExpect(status().isCreated());
        mvc.perform(post("/api/campaigns/3/tiers").with(member(DENIZ)).contentType(MediaType.APPLICATION_JSON)
                        .content(tier.formatted("9999999999.98", itemId)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INVALID_REWARD_TIERS"));
    }

    @Test
    void largeSettlementCreditsFullWalletsOnce() {
        int id = insertOverdueCampaign("110.00");
        jdbc.update("UPDATE Pledge SET amount = 6000000000 WHERE campaign_id = :id", Map.of("id", id));
        jdbc.update("""
                UPDATE Wallet w SET held_balance = (
                    SELECT SUM(amount) FROM Pledge WHERE backer_id = w.member_id AND status = 'HELD'
                ) WHERE member_id IN (:can, :zeynep)
                """, Map.of("can", CAN, "zeynep", ZEYNEP));
        jdbc.update("""
                UPDATE Wallet SET balance = 9999999999.99 - held_balance WHERE member_id IN (:deniz, :elif)
                """, Map.of("deniz", DENIZ, "elif", ELIF));

        deadlineService.settle(id);
        deadlineService.settle(id);

        assertThat(campaignStatus(id)).isEqualTo("SUCCESSFUL");
        assertThat(jdbc.queryForObject("SELECT gross_amount FROM Payout WHERE campaign_id = :id",
                Map.of("id", id), BigDecimal.class)).isEqualByComparingTo("12000000000.00");
        assertWallet(DENIZ, "21399999984.99", "15.00");
        assertWallet(ELIF, "10119999896.99", "103.00");
        assertWallet(CAN, "230.00", "10.00");
        assertWallet(ZEYNEP, "1235.00", "565.00");
    }

    @Test
    void collectsFundedCampaignOnce() {
        int campaignId = insertOverdueCampaign("110.00");
        BigDecimal before = allMoney();

        assertThat(deadlineService.findOverdueCampaigns()).containsExactly(campaignId);
        deadlineService.settle(campaignId);
        deadlineService.settle(campaignId); // The second run finds nothing to do.

        assertThat(campaignStatus(campaignId)).isEqualTo("SUCCESSFUL");
        assertWallet(CAN, "230.00", "10.00");     // 290 - 60
        assertWallet(ZEYNEP, "1235.00", "565.00"); // 1285 - 50
        assertWallet(DENIZ, "592.50", "15.00");   // 488 + 110 - 5.50
        assertWallet(ELIF, "698.00", "103.00");   // 697 + 2% of 50
        // Only the 5.50 fee leaves the wallets; the 1.00 credit is paid by the platform.
        assertThat(allMoney()).isEqualByComparingTo(before.subtract(new BigDecimal("4.50")));
        assertThat(count("Pledge", campaignId, "CAPTURED")).isEqualTo(2);
        assertThat(count("Referral", campaignId, "CREDITED")).isEqualTo(1);
        assertThat(notifications(campaignId, "CAMPAIGN_FUNDED")).isEqualTo(4); // 2 backers, creator, 1 team member
    }

    @Test
    void releasesCampaignThatMissedItsGoal() {
        int campaignId = insertOverdueCampaign("110.01");
        BigDecimal before = allMoney();

        deadlineService.settle(campaignId);

        assertThat(campaignStatus(campaignId)).isEqualTo("FAILED");
        assertWallet(CAN, "290.00", "10.00");
        assertWallet(ZEYNEP, "1285.00", "565.00");
        assertThat(allMoney()).isEqualByComparingTo(before);
        assertThat(count("Pledge", campaignId, "REFUNDED")).isEqualTo(2);
        assertThat(notifications(campaignId, "CAMPAIGN_FAILED")).isEqualTo(4);
    }

    @Test
    void doesNotSettleCampaignThatIsStillRunning() {
        deadlineService.settle(LAMP);
        assertThat(campaignStatus(LAMP)).isEqualTo("LIVE");
    }

    @Test
    void suspensionReleasesThePledgesOnce() throws Exception {
        mvc.perform(post("/api/admin/campaigns/1/suspend").with(member(ELIF))).andExpect(status().isForbidden());
        mvc.perform(post("/api/admin/campaigns/1/suspend").with(admin())).andExpect(status().isNoContent());

        assertThat(campaignStatus(LAMP)).isEqualTo("SUSPENDED");
        mvc.perform(get("/api/campaigns/1")).andExpect(status().isOk())
                .andExpect(jsonPath("$.suspendedAt").isNotEmpty())
                .andExpect(jsonPath("$.daysLeft").value(0));
        assertWallet(ELIF, "752.00", "48.00");
        assertThat(count("Pledge", LAMP, "REFUNDED")).isEqualTo(3);
        assertThat(notifications(LAMP, "CAMPAIGN_SUSPENDED")).isEqualTo(5); // 3 backers, creator, 1 team member

        mvc.perform(post("/api/admin/campaigns/1/suspend").with(admin())).andExpect(status().isConflict());
        assertWallet(ELIF, "752.00", "48.00");
    }

    /** 110.00 pledged: Can 60.00 and Zeynep 50.00, referred by Elif. Deniz owns it, Mert is in the team. */
    private int insertOverdueCampaign(String goal) {
        int campaignId = jdbc.queryForObject("""
                INSERT INTO Campaign (creator_id, category_id, admin_id, title, description, funding_goal,
                                      start_date, deadline, status, decision, review_date)
                VALUES (:creator, 2, 1, 'Overdue', 'Ended a minute ago.', :goal,
                        CURRENT_TIMESTAMP - INTERVAL '10 days', CURRENT_TIMESTAMP - INTERVAL '1 minute',
                        'LIVE', 'APPROVED', CURRENT_TIMESTAMP - INTERVAL '10 days')
                RETURNING campaign_id
                """, Map.of("creator", DENIZ, "goal", new BigDecimal(goal)), Integer.class);
        Map<String, Integer> id = Map.of("id", campaignId);
        jdbc.update("INSERT INTO TeamMember (campaign_id, member_id, role) VALUES (:id, " + MERT + ", 'OTHER')", id);
        jdbc.update("INSERT INTO RewardTier (campaign_id, tier_no, title, min_amount) VALUES (:id, 1, 'T', 1)", id);
        // T1 would reject pledges after the deadline, as in seed.sql.
        jdbc.getJdbcTemplate().execute("ALTER TABLE Pledge DISABLE TRIGGER trg_pledge_eligibility");
        jdbc.update("""
                INSERT INTO Pledge (backer_id, campaign_id, tier_no, region_id, amount)
                VALUES (5, :id, 1, 1, 60.00), (6, :id, 1, 1, 50.00)
                """, id);
        jdbc.getJdbcTemplate().execute("ALTER TABLE Pledge ENABLE TRIGGER trg_pledge_eligibility");
        jdbc.update("INSERT INTO Referral (backer_id, campaign_id, referrer_id) VALUES (6, :id, 4)", id);
        walletService.hold(CAN, new BigDecimal("60.00"));
        walletService.hold(ZEYNEP, new BigDecimal("50.00"));
        return campaignId;
    }

    private ResultActions confirm(String body) throws Exception {
        return mvc.perform(post("/api/pledges").with(member(newBacker))
                .contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private String campaignStatus(int campaignId) {
        return jdbc.queryForObject("SELECT status FROM Campaign WHERE campaign_id = :id",
                Map.of("id", campaignId), String.class);
    }

    private int count(String table, int campaignId, String status) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM " + table + " WHERE campaign_id = :id AND status = :status",
                Map.of("id", campaignId, "status", status), Integer.class);
    }

    private int notifications(int campaignId, String type) {
        return jdbc.queryForObject("SELECT COUNT(*) FROM Notification WHERE campaign_id = :id AND type = :type",
                Map.of("id", campaignId, "type", type), Integer.class);
    }

    private BigDecimal allMoney() {
        return jdbc.queryForObject("SELECT SUM(balance + held_balance) FROM Wallet", Map.of(), BigDecimal.class);
    }

    private void assertWallet(int memberId, String balance, String heldBalance) {
        WalletResponse wallet = walletService.getWallet(memberId);
        assertThat(wallet.balance()).isEqualByComparingTo(balance);
        assertThat(wallet.heldBalance()).isEqualByComparingTo(heldBalance);
    }

    private static RequestPostProcessor member(int userId) {
        return authentication(new AuthUser(userId, "member" + userId, AuthUser.Role.MEMBER).toAuthentication());
    }

    private static RequestPostProcessor admin() {
        return authentication(new AuthUser(1, "admin", AuthUser.Role.ADMIN).toAuthentication());
    }
}
