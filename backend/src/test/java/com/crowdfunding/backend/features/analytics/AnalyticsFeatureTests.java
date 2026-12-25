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
                // His only campaign succeeded and one of two deliveries is late. The report is still open, so it does not count.
                .andExpect(jsonPath("$[0].creatorName").value("mert"))
                .andExpect(jsonPath("$[0].deliveries").value(2))
                .andExpect(jsonPath("$[0].lateDeliveries").value(1))
                .andExpect(jsonPath("$[0].lateRate").value(50.0))
                .andExpect(jsonPath("$[0].successRate").value(100.0))
                .andExpect(jsonPath("$[0].confirmedReports").value(0))
                .andExpect(jsonPath("$[0].reliability").value(50))
                // No campaign has ended yet, so there is no score.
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
    void failedAndSuspendedCampaignsLowerTheScore() throws Exception {
        jdbc.update("UPDATE Campaign SET status = 'SUSPENDED' WHERE campaign_id = 2", Map.of());
        jdbc.update("UPDATE Shipment SET status = 'DELIVERED', delivered_at = CURRENT_TIMESTAMP - INTERVAL '11 days'",
                Map.of());
        open("/api/analytics/creators/3", CAN)
                .andExpect(jsonPath("$.endedCampaigns").value(2))
                .andExpect(jsonPath("$.successRate").value(50.0))
                .andExpect(jsonPath("$.reliability").value(50));
        jdbc.update("UPDATE Campaign SET status = 'FAILED' WHERE campaign_id = 1", Map.of());
        open("/api/analytics/creators/2", CAN)
                .andExpect(jsonPath("$.lateRate").isEmpty())
                .andExpect(jsonPath("$.reliability").value(0));
    }

    @Test
    void creatorWhoNeverShipsIsLate() throws Exception {
        jdbc.update("DELETE FROM Shipment", Map.of());
        open("/api/analytics/creators/3", CAN)
                .andExpect(jsonPath("$.deliveries").value(2))
                .andExpect(jsonPath("$.lateRate").value(100.0))
                .andExpect(jsonPath("$.reliability").value(0));
        // Before the estimated date there is nothing to judge yet.
        jdbc.update("UPDATE Ships SET estimated_delivery_date = CURRENT_DATE + 5 WHERE item_id = 6", Map.of());
        open("/api/analytics/creators/3", CAN)
                .andExpect(jsonPath("$.deliveries").value(0))
                .andExpect(jsonPath("$.reliability").value(100));
    }

    // Admin reports

    @Test
    void overviewCoversTheWholePlatform() throws Exception {
        open("/api/admin/analytics/overview", ADMIN)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.endedCampaigns").value(1))
                .andExpect(jsonPath("$.successRate").value(100.0))
                .andExpect(jsonPath("$.pledgeCount").value(8))
                .andExpect(jsonPath("$.averagePledge").value(130.38))
                .andExpect(jsonPath("$.lateRate").value(50.0));
    }

    @Test
    void rejectsReversedRangesOnEveryPeriodReport() throws Exception {
        for (String report : new String[]{"categories", "top-creators", "top-referrers"}) {
            open("/api/admin/analytics/" + report + "?from=2026-01-02&to=2026-01-01", ADMIN)
                    .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_DATE_RANGE"));
        }
    }

    @Test
    void suspensionCountsOnceOnTheDecisionDate() throws Exception {
        jdbc.update("""
                UPDATE Campaign SET status = 'SUSPENDED', suspended_at = '2000-06-01'
                WHERE campaign_id = 1
                """, Map.of());
        jdbc.update("""
                INSERT INTO Notification (member_id, campaign_id, type, message, created_at)
                VALUES (2, 1, 'CAMPAIGN_SUSPENDED', 'Suspended', '2000-06-01'),
                       (3, 1, 'CAMPAIGN_SUSPENDED', 'Suspended', '2000-06-01')
                """, Map.of());
        String url = "/api/admin/analytics/categories";
        open(url + "?from=2000-06-01&to=2000-06-01", ADMIN)
                .andExpect(jsonPath("$[0].endedCampaigns").value(1));
        jdbc.update("DELETE FROM Notification WHERE campaign_id = 1 AND type = 'CAMPAIGN_SUSPENDED'", Map.of());
        open(url + "?from=2000-06-01&to=2000-06-01", ADMIN)
                .andExpect(jsonPath("$[0].endedCampaigns").value(1));
        open(url + "?from=2000-06-02", ADMIN)
                .andExpect(jsonPath("$[?(@.categoryName=='Gadgets')].endedCampaigns").value(0));
    }

    @Test
    void parentCategoryIncludesItsSubcategories() throws Exception {
        jdbc.update("UPDATE Campaign SET status = 'FAILED' WHERE campaign_id = 1", Map.of());
        String url = "/api/admin/analytics/categories";
        open(url, ADMIN).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(8))
                .andExpect(jsonPath("$[0].categoryName").value("Software"))
                .andExpect(jsonPath("$[0].successRate").value(100.0))
                .andExpect(jsonPath("$[0].averagePledge").value(175.00))
                .andExpect(jsonPath("$[1].categoryName").value("Technology"))
                .andExpect(jsonPath("$[1].endedCampaigns").value(2))
                .andExpect(jsonPath("$[1].successRate").value(50.0))
                .andExpect(jsonPath("$[1].averagePledge").value(96.00))
                .andExpect(jsonPath("$[2].categoryName").value("Gadgets"))
                .andExpect(jsonPath("$[2].successRate").value(0.0))
                .andExpect(jsonPath("$[3].successRate").isEmpty());
        open(url + "?to=2000-01-01", ADMIN)
                .andExpect(jsonPath("$[0].endedCampaigns").value(0))
                .andExpect(jsonPath("$[0].pledgeCount").value(0));
    }

    @Test
    void ranksCreatorsAndReferrers() throws Exception {
        open("/api/admin/analytics/top-creators", ADMIN)
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].creatorName").value("mert"))
                .andExpect(jsonPath("$[0].backerCount").value(2))
                .andExpect(jsonPath("$[0].raised").value(350.00));
        open("/api/admin/analytics/top-referrers", ADMIN)
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].referrerName").value("deniz"))
                .andExpect(jsonPath("$[0].referredAmount").value(150.00))
                .andExpect(jsonPath("$[0].earnedCredit").value(3.00))
                .andExpect(jsonPath("$[1].earnedCredit").value(0));
        open("/api/admin/analytics/top-referrers?limit=1", ADMIN).andExpect(jsonPath("$.length()").value(1));
        open("/api/admin/analytics/top-creators?to=2000-01-01", ADMIN).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void refusesInvalidReportFiltersAndOtherUsers() throws Exception {
        open("/api/admin/analytics/top-creators?limit=0", ADMIN).andExpect(status().isBadRequest());
        open("/api/admin/analytics/top-creators?from=yesterday", ADMIN).andExpect(status().isBadRequest());
        for (String report : new String[] {"overview", "categories", "top-creators", "top-referrers"}) {
            open("/api/admin/analytics/" + report, MERT).andExpect(status().isForbidden());
        }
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
                .andExpect(jsonPath("$.pendingCredit").value(0)); // Can is on the team of campaign 2.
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
