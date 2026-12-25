package com.crowdfunding.backend.features.wallet;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.features.wallet.dto.response.WalletResponse;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import com.crowdfunding.backend.security.AuthUser;
import java.math.BigDecimal;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.IllegalTransactionStateException;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class WalletFeatureTests {

    private static final int DENIZ = 2;
    private static final int MERT = 3;
    private static final int ELIF = 4;
    private static final int CAN = 5;
    private static final int ZEYNEP = 6;
    private static final int BOARD_GAME = 2;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private WalletService walletService;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    @Test
    void showsOwnBalances() throws Exception {
        mvc.perform(get("/api/wallet").with(member(ELIF)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(697.00))
                .andExpect(jsonPath("$.heldBalance").value(103.00))
                .andExpect(jsonPath("$.totalBalance").value(800.00));
    }

    @Test
    void rejectsAnonymousAndAdmin() throws Exception {
        mvc.perform(get("/api/wallet")).andExpect(status().isUnauthorized());
        AuthUser admin = new AuthUser(1, "admin", AuthUser.Role.ADMIN);
        mvc.perform(get("/api/wallet").with(authentication(admin.toAuthentication())))
                .andExpect(status().isForbidden());
    }

    @Test
    void overflowingDepositReportsWalletLimit() throws Exception {
        mvc.perform(deposit("{\"amount\":9999999999.99}"))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("WALLET_BALANCE_LIMIT_EXCEEDED"));
    }

    @Test
    void depositLimitIncludesMoneyThatMayBeRefunded() throws Exception {
        mvc.perform(deposit("{\"amount\":9999999199.99}")).andExpect(status().isOk());
        mvc.perform(deposit("{\"amount\":0.01}")).andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("WALLET_BALANCE_LIMIT_EXCEEDED"));
        assertWallet(ELIF, "9999999896.99", "103.00");
    }

    @Test
    void depositAddsToTheSpendableBalance() throws Exception {
        mvc.perform(deposit("{\"amount\": 100.25}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(797.25))
                .andExpect(jsonPath("$.heldBalance").value(103.00));
    }

    @ParameterizedTest
    @ValueSource(strings = {"{}", "{\"amount\": 0}", "{\"amount\": -5}", "{\"amount\": 1.005}",
            "{\"amount\": 10000000000}"})
    void rejectsInvalidDeposits(String body) throws Exception {
        mvc.perform(deposit(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));
        assertWallet(ELIF, "697.00", "103.00");
    }

    @Test
    void listsActiveHoldsNewestFirst() throws Exception {
        mvc.perform(get("/api/wallet/holds").with(member(ELIF)))
                .andExpect(status().isOk())
                // The CAPTURED pledge to campaign 5 is not a hold.
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].campaignId").value(1))
                .andExpect(jsonPath("$[0].amount").value(55.00))
                .andExpect(jsonPath("$[0].daysLeft").value(20))
                .andExpect(jsonPath("$[1].campaignId").value(2));
    }

    @Test
    void holdMovesMoneyAndAllowsTheExactBalance() {
        walletService.hold(ELIF, new BigDecimal("697.00"));
        assertWallet(ELIF, "0.00", "800.00");
    }

    @Test
    void holdRejectsMoreThanTheBalance() {
        assertThatThrownBy(() -> walletService.hold(ELIF, new BigDecimal("697.01")))
                .isInstanceOfSatisfying(BusinessRuleException.class,
                        ex -> assertThat(ex.getCode()).isEqualTo("INSUFFICIENT_BALANCE"));
        assertWallet(ELIF, "697.00", "103.00");
    }

    @Test
    void releaseReturnsOnlyThisCampaignsHolds() {
        assertThat(walletService.releaseHolds(BOARD_GAME)).isEqualTo(3);
        assertWallet(ELIF, "745.00", "55.00");
        assertWallet(DENIZ, "503.00", "0.00");
        assertWallet(ZEYNEP, "1785.00", "65.00");
        assertWallet(CAN, "290.00", "10.00");
    }

    @Test
    void collectsPaysTheCreatorAndExcludesTheTeamReferrer() {
        jdbc.update("UPDATE Campaign SET status = 'SUCCESSFUL' WHERE campaign_id = :campaignId",
                Map.of("campaignId", BOARD_GAME));
        jdbc.update("""
                INSERT INTO Payout (campaign_id, gross_amount, platform_fee)
                VALUES (:campaignId, 563.00, 28.15)
                """, Map.of("campaignId", BOARD_GAME));

        assertThat(walletService.captureHolds(BOARD_GAME)).isEqualTo(3);
        walletService.payCreator(BOARD_GAME);
        assertThat(walletService.creditReferrers(BOARD_GAME, new BigDecimal("0.02"))).isZero();

        jdbc.update("UPDATE Pledge SET status = 'CAPTURED' WHERE campaign_id = :campaignId",
                Map.of("campaignId", BOARD_GAME));
        jdbc.getJdbcTemplate().execute("SET CONSTRAINTS trg_paid_total IMMEDIATE");
        assertWallet(ELIF, "697.00", "55.00");
        assertWallet(ZEYNEP, "1285.00", "65.00");
        assertWallet(MERT, "967.35", "0.00"); // 432.50 + 534.85
        assertWallet(CAN, "290.00", "10.00"); // Can is a manager for this campaign.
    }

    @Test
    void payingTheCreatorNeedsARecordedPayout() {
        assertThatThrownBy(() -> walletService.payCreator(BOARD_GAME))
                .isInstanceOf(IllegalStateException.class);
    }

    @Test
    @Transactional(propagation = Propagation.NOT_SUPPORTED)
    void pledgeMoneyNeedsTheCallersTransaction() {
        assertThatThrownBy(() -> walletService.hold(ELIF, BigDecimal.ONE))
                .isInstanceOf(IllegalTransactionStateException.class);
    }

    private static MockHttpServletRequestBuilder deposit(String body) {
        return post("/api/wallet/deposits").with(member(ELIF))
                .contentType(MediaType.APPLICATION_JSON).content(body);
    }

    private static RequestPostProcessor member(int userId) {
        return authentication(new AuthUser(userId, "member" + userId, AuthUser.Role.MEMBER).toAuthentication());
    }

    private void assertWallet(int memberId, String balance, String heldBalance) {
        WalletResponse wallet = walletService.getWallet(memberId);
        assertThat(wallet.balance()).isEqualByComparingTo(balance);
        assertThat(wallet.heldBalance()).isEqualByComparingTo(heldBalance);
    }
}
