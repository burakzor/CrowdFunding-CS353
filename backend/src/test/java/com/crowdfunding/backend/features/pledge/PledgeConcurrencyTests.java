package com.crowdfunding.backend.features.pledge;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.doThrow;

import com.crowdfunding.backend.common.exception.ApiException;
import com.crowdfunding.backend.features.pledge.dto.request.PledgeRequest;
import com.crowdfunding.backend.features.pledge.service.CampaignGateway;
import com.crowdfunding.backend.features.pledge.service.PledgeService;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CyclicBarrier;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoSpyBean;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

/** Real commits, because the locks only matter between transactions. Cleans up after itself. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
class PledgeConcurrencyTests {

    private static final int LAMP = 1;
    private static final int TURKEY = 1;

    @Autowired
    private PledgeService pledgeService;

    @Autowired
    private WalletService walletService;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    @MockitoSpyBean
    private CampaignGateway campaignGateway;

    @Autowired
    private PlatformTransactionManager transactionManager;

    private int first;
    private int second;

    @BeforeEach
    void setUp() {
        first = insertBacker("racer1");
        second = insertBacker("racer2");
        // Elif and Zeynep hold two, so one is left.
        setLampLimit(3);
    }

    @AfterEach
    void cleanUp() {
        Map<String, List<Integer>> ids = Map.of("ids", List.of(first, second));
        jdbc.update("DELETE FROM Pledge WHERE backer_id IN (:ids)", ids);
        jdbc.update("DELETE FROM Users WHERE user_id IN (:ids)", ids);
        setLampLimit(100);
        setFirstGoal("15000");
    }

    @Test
    void onlyOneBackerGetsTheLastUnit() throws Exception {
        assertThat(race(first, 1, second, 1)).containsExactlyInAnyOrder("OK", "TIER_SOLD_OUT");
        assertThat(held(first).add(held(second))).isEqualByComparingTo("60.00");
    }

    @Test
    void backerCannotPledgeTwiceAtTheSameTime() throws Exception {
        assertThat(race(first, 1, first, 2)).containsExactlyInAnyOrder("OK", "ALREADY_PLEDGED");
        assertThat(held(first)).isEqualByComparingTo("60.00");
    }

    @Test
    void failureInTheLastStepUndoesThePledge() {
        doThrow(new IllegalStateException("boom")).when(campaignGateway).unlockStretchGoals(anyInt());
        assertThatThrownBy(() -> pledge(first, 1)).hasMessage("boom");
        assertThat(held(first)).isEqualByComparingTo("0");
        assertThat(pledgeService.getPledges(first)).isEmpty();
    }

    @Test
    void twoPledgesAtTheSameTimeUnlockTheGoalTheyReachTogether() throws Exception {
        jdbc.update("UPDATE Wallet SET balance = 5000 WHERE member_id IN (:ids)", Map.of("ids", List.of(first, second)));
        setFirstGoal("10100"); // 130 is pledged already; only both pledges of 5000 reach it.
        try (ExecutorService pool = Executors.newSingleThreadExecutor()) {
            Future<?> other = new TransactionTemplate(transactionManager).execute(tx -> {
                pledge(first, 1, "5000.00");
                Future<?> running = pool.submit(() -> pledge(second, 2, "5000.00"));
                // It has to wait for this transaction, otherwise neither pledge sees the other.
                assertThatThrownBy(() -> running.get(2, TimeUnit.SECONDS)).isInstanceOf(TimeoutException.class);
                return running;
            });
            other.get();
        }
        assertThat(jdbc.queryForObject("""
                SELECT unlocked_at IS NOT NULL FROM StretchGoal WHERE campaign_id = 1 AND goal_no = 1
                """, Map.of(), Boolean.class)).isTrue();
    }

    private List<String> race(int backerA, int tierA, int backerB, int tierB) throws Exception {
        CyclicBarrier start = new CyclicBarrier(2);
        try (ExecutorService pool = Executors.newFixedThreadPool(2)) {
            Future<String> a = pool.submit(() -> attempt(start, backerA, tierA));
            Future<String> b = pool.submit(() -> attempt(start, backerB, tierB));
            return List.of(a.get(), b.get());
        }
    }

    private String attempt(CyclicBarrier start, int backerId, int tierNo) throws Exception {
        start.await();
        try {
            pledge(backerId, tierNo);
            return "OK";
        } catch (ApiException ex) {
            return ex.getCode();
        }
    }

    private void pledge(int backerId, int tierNo) {
        pledge(backerId, tierNo, "60.00");
    }

    private void pledge(int backerId, int tierNo, String amount) {
        pledgeService.confirmPledge(backerId,
                new PledgeRequest(LAMP, tierNo, TURKEY, new BigDecimal(amount), null));
    }

    private BigDecimal held(int backerId) {
        return walletService.getWallet(backerId).heldBalance();
    }

    private void setLampLimit(int limit) {
        jdbc.update("UPDATE RewardTier SET quantity_limit = :limit WHERE campaign_id = 1 AND tier_no = 1",
                Map.of("limit", limit));
    }

    private void setFirstGoal(String target) {
        jdbc.update("""
                UPDATE StretchGoal SET target_amount = :target, unlocked_at = NULL
                WHERE campaign_id = 1 AND goal_no = 1
                """, Map.of("target", new BigDecimal(target)));
    }

    private int insertBacker(String name) {
        // One statement, because a user without a subtype is refused at commit.
        int userId = jdbc.queryForObject("""
                WITH new_user AS (
                    INSERT INTO Users (full_name, user_name, user_email, password)
                    VALUES (:name, :name, :name || '@example.com', 'x')
                    RETURNING user_id
                )
                INSERT INTO Member (user_id) SELECT user_id FROM new_user
                RETURNING user_id
                """, Map.of("name", name), Integer.class);
        Map<String, Integer> id = Map.of("id", userId);
        jdbc.update("""
                INSERT INTO Backer (user_id, street, city, postal_code, country)
                VALUES (:id, 'Ataturk Cd. 1', 'Ankara', '06800', 'Turkey')
                """, id);
        jdbc.update("INSERT INTO Wallet (member_id, balance) VALUES (:id, 200.00)", id);
        return userId;
    }
}
