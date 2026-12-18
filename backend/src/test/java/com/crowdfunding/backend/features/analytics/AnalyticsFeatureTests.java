package com.crowdfunding.backend.features.analytics;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.security.AuthUser;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

/** Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class AnalyticsFeatureTests {

    private static final AuthUser ADMIN = new AuthUser(1, "admin", AuthUser.Role.ADMIN);
    private static final AuthUser DENIZ = new AuthUser(2, "deniz", AuthUser.Role.MEMBER);
    private static final AuthUser MERT = new AuthUser(3, "mert", AuthUser.Role.MEMBER);
    private static final AuthUser CAN = new AuthUser(5, "can", AuthUser.Role.MEMBER);

    @Autowired
    private MockMvc mvc;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    @Test
    void adminSeesCreatorsWithTheLeastReliableFirst() throws Exception {
        open("/api/admin/analytics/creators", ADMIN)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                // One of two shipments is late. The report is still open, so it does not count.
                .andExpect(jsonPath("$[0].creatorName").value("mert"))
                .andExpect(jsonPath("$[0].shipments").value(2))
                .andExpect(jsonPath("$[0].lateShipments").value(1))
                .andExpect(jsonPath("$[0].lateRate").value(50.0))
                .andExpect(jsonPath("$[0].confirmedReports").value(0))
                .andExpect(jsonPath("$[0].reliability").value(50))
                // Nothing shipped yet, so there is no score.
                .andExpect(jsonPath("$[1].creatorName").value("deniz"))
                .andExpect(jsonPath("$[1].lateRate").isEmpty())
                .andExpect(jsonPath("$[1].reliability").isEmpty());
        open("/api/admin/analytics/creators", MERT).andExpect(status().isForbidden());
    }

    @Test
    void onlyConfirmedReportsLowerTheScore() throws Exception {
        jdbc.update("UPDATE Shipment SET status = 'DELIVERED', delivered_at = CURRENT_TIMESTAMP - INTERVAL '11 days'",
                Map.of());
        open("/api/analytics/creators/3", CAN).andExpect(jsonPath("$.reliability").value(100));
        closeReport("REJECTED");
        open("/api/analytics/creators/3", CAN).andExpect(jsonPath("$.reliability").value(100));
        closeReport("RESOLVED");
        open("/api/analytics/creators/3", CAN)
                .andExpect(jsonPath("$.confirmedReports").value(1))
                .andExpect(jsonPath("$.reliability").value(50));
    }

    @Test
    void scoreNeverDropsBelowZero() throws Exception {
        jdbc.update("UPDATE Shipment SET delivered_at = CURRENT_TIMESTAMP WHERE backer_id = 4", Map.of());
        closeReport("RESOLVED");
        open("/api/analytics/creators/3", CAN).andExpect(jsonPath("$.reliability").value(0));
        open("/api/analytics/creators/4", CAN).andExpect(status().isNotFound());
    }

    @Test
    void ownerSeesFundedCampaignWithPayout() throws Exception {
        open("/api/analytics/campaigns/5", MERT)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentAmount").value(350.00))
                .andExpect(jsonPath("$.backerCount").value(2))
                .andExpect(jsonPath("$.averagePledge").value(175.00))
                .andExpect(jsonPath("$.referredPledges").value(1))
                .andExpect(jsonPath("$.referredAmount").value(150.00))
                .andExpect(jsonPath("$.payout.platformFee").value(17.50))
                .andExpect(jsonPath("$.payout.net").value(332.50))
                .andExpect(jsonPath("$.tiers[0].amount").value(350.00))
                .andExpect(jsonPath("$.days.length()").value(2));
    }

    @Test
    void liveCampaignHasNoPayout() throws Exception {
        open("/api/analytics/campaigns/1", DENIZ)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.payout").isEmpty())
                .andExpect(jsonPath("$.tiers[0].backerCount").value(2))
                .andExpect(jsonPath("$.tiers[1].backerCount").value(1));
    }

    @Test
    void campaignWithoutPledgesShowsZeros() throws Exception {
        open("/api/analytics/campaigns/3", DENIZ)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.averagePledge").value(0))
                .andExpect(jsonPath("$.days.length()").value(0));
    }

    @Test
    void campaignAnalyticsAreForTheOwnerOnly() throws Exception {
        open("/api/analytics/campaigns/5", CAN).andExpect(status().isForbidden());
        open("/api/analytics/campaigns/999", CAN).andExpect(status().isNotFound());
    }

    @Test
    void separatesEarnedFromPendingReferralCredit() throws Exception {
        open("/api/analytics/referrals", DENIZ)
                .andExpect(jsonPath("$.earnedCredit").value(3.00))
                .andExpect(jsonPath("$.pendingCredit").value(0));
        open("/api/analytics/referrals", CAN)
                .andExpect(jsonPath("$.referredPledges").value(1))
                .andExpect(jsonPath("$.earnedCredit").value(0))
                .andExpect(jsonPath("$.pendingCredit").value(0.96));
        open("/api/analytics/referrals", MERT).andExpect(jsonPath("$.campaigns.length()").value(0));
    }

    @Test
    void refundedPledgeLeavesNoPendingCredit() throws Exception {
        jdbc.update("UPDATE Pledge SET status = 'REFUNDED' WHERE campaign_id = 2", Map.of());
        open("/api/analytics/referrals", CAN).andExpect(jsonPath("$.pendingCredit").value(0));
    }

    private void closeReport(String newStatus) {
        jdbc.update("""
                UPDATE DeliveryReport
                SET status = :status, admin_id = 1, handled_date = CURRENT_TIMESTAMP
                """, Map.of("status", newStatus));
    }

    private ResultActions open(String url, AuthUser user) throws Exception {
        return mvc.perform(get(url).with(authentication(user.toAuthentication())));
    }
}
