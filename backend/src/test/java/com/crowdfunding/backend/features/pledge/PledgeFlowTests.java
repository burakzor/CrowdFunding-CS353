package com.crowdfunding.backend.features.pledge;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.doAnswer;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.pledge.service.CampaignGateway;
import com.crowdfunding.backend.features.pledge.service.DeadlineService;
import com.crowdfunding.backend.features.pledge.service.PledgeReleaseService;
import com.crowdfunding.backend.features.wallet.dto.response.WalletResponse;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import com.crowdfunding.backend.security.AuthUser;
import java.math.BigDecimal;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/**
 * P2, DL3, DL4 and the shared release. Runs on a database filled with seed.sql;
 * every test rolls back. The campaign feature is replaced by the statements of
 * the design report until it is merged.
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
    private PledgeReleaseService pledgeReleaseService;

    @Autowired
    private WalletService walletService;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    @MockitoBean
    private CampaignGateway campaignGateway;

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
        jdbc.update("INSERT INTO Backer (user_id) VALUES (:id)", id);
        jdbc.update("INSERT INTO Wallet (member_id, balance) VALUES (:id, 100.00)", id);

        doAnswer(call -> setStatus(call.getArgument(0), "SUCCESSFUL")).when(campaignGateway).markSuccessful(anyInt());
        doAnswer(call -> setStatus(call.getArgument(0), "FAILED")).when(campaignGateway).markFailed(anyInt());
        doAnswer(call -> {
            jdbc.update("""
                    UPDATE StretchGoal
                    SET unlocked_at = CURRENT_TIMESTAMP
                    WHERE campaign_id = :campaignId
                      AND unlocked_at IS NULL
                      AND target_amount <= (SELECT SUM(amount) FROM Pledge
                                            WHERE campaign_id = :campaignId
                                              AND status IN ('HELD', 'CAPTURED'))
                    """, Map.of("campaignId", call.<Integer>getArgument(0)));
            return null;
        }).when(campaignGateway).unlockStretchGoals(anyInt());
    }

    @Test
    void confirmsPledgeHoldsMoneyAndUnlocksGoals() throws Exception {
        // 130 is pledged already, so 60 more crosses the first goal only.
        jdbc.update("UPDATE StretchGoal SET target_amount = 190 WHERE campaign_id = 1 AND goal_no = 1", Map.of());

        confirm("{\"campaignId\": 1, \"tierNo\": 1, \"regionId\": 1, \"amount\": 60, \"referrerId\": 4}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.pledge.status").value("HELD"))
                .andExpect(jsonPath("$.pledge.tierTitle").value("Early Bird"))
                .andExpect(jsonPath("$.pledge.regionName").value("Turkey"))
                .andExpect(jsonPath("$.pledge.referrerName").value("elif"))
                .andExpect(jsonPath("$.currentAmount").value(190.00))
                .andExpect(jsonPath("$.backerCount").value(4))
                .andExpect(jsonPath("$.progressPct").value(1))
                .andExpect(jsonPath("$.remainingQuantity").value(97))
                .andExpect(jsonPath("$.unlockedStretchGoals.length()").value(1));
        assertWallet(newBacker, "40.00", "60.00");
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
    void suspensionCanUseTheSharedRelease() {
        setStatus(LAMP, "SUSPENDED");
        assertThat(pledgeReleaseService.releasePledges(LAMP, NotificationType.CAMPAIGN_SUSPENDED, "Suspended."))
                .isEqualTo(3);
        assertWallet(ELIF, "752.00", "48.00");
        assertThat(count("Pledge", LAMP, "REFUNDED")).isEqualTo(3);
        assertThat(notifications(LAMP, "CAMPAIGN_SUSPENDED")).isEqualTo(3);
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

    private Object setStatus(int campaignId, String newStatus) {
        assertThat(jdbc.update("UPDATE Campaign SET status = :status WHERE campaign_id = :id AND status = 'LIVE'",
                Map.of("status", newStatus, "id", campaignId))).isEqualTo(1);
        return null;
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
}
