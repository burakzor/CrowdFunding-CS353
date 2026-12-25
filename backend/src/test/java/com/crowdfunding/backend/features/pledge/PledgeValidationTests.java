package com.crowdfunding.backend.features.pledge;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.pledge.dto.request.PledgeCheckRequest;
import com.crowdfunding.backend.features.pledge.dto.response.PledgeCheckResponse;
import com.crowdfunding.backend.features.pledge.model.ShippingDestination;
import com.crowdfunding.backend.features.pledge.service.PledgeService;
import com.crowdfunding.backend.security.AuthUser;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/** S1-S3, RF1 and trigger T1. Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class PledgeValidationTests {

    private static final int DENIZ = 2;
    private static final int MERT = 3;
    private static final int ELIF = 4;
    private static final int LAMP = 1;
    private static final int DRAFT = 3;
    private static final int ENDED = 5;
    private static final int TURKEY = 1;
    private static final int REST_OF_WORLD = 4;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private PledgeService pledgeService;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    private int newBacker;

    // Every seeded member already backs or works on both live campaigns.
    @BeforeEach
    void createBacker() {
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

    // S1

    @Test
    void listsOnlyRegionsEveryPhysicalItemShipsTo() throws Exception {
        mvc.perform(get("/api/pledges/shipping-options?campaignId=1&tierNo=1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].regionName").value("Europe"))
                .andExpect(jsonPath("$[0].shippingCost").value(15.00));
    }

    @Test
    void shippingCostCountsItemQuantity() {
        assertThat(pledgeService.getShippingOptions(ENDED, 1))
                .filteredOn(o -> o.regionId() == TURKEY)
                .singleElement()
                .satisfies(o -> assertThat(o.shippingCost()).isEqualByComparingTo("2.00"));
    }

    @Test
    void digitalTierShipsEverywhereForFree() {
        assertThat(pledgeService.getShippingOptions(LAMP, 2))
                .hasSize(4)
                .allSatisfy(o -> assertThat(o.shippingCost()).isEqualByComparingTo("0"));
    }

    @Test
    void unknownTierHasNoShippingOptions() {
        assertThatThrownBy(() -> pledgeService.getShippingOptions(LAMP, 99)).isInstanceOf(NotFoundException.class);
    }

    @Test
    void fractionalTierCannotBeSilentlyTruncated() throws Exception {
        mvc.perform(post("/api/pledges/check").with(member(newBacker)).contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"campaignId":1,"tierNo":1.5,"regionId":1,"amount":55.50}
                                """))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("MALFORMED_REQUEST"));
    }

    @Test
    void resolvesCountryNamesAndCodesWithoutAcceptingUnknownDestinations() {
        assertThat(ShippingDestination.matches(" TÜRKİYE ", "Turkey")).isTrue();
        assertThat(ShippingDestination.matches("DE", "Europe")).isTrue();
        assertThat(ShippingDestination.matches("USA", "North America")).isTrue();
        assertThat(ShippingDestination.matches("Japan", "Rest of World")).isTrue();
        assertThat(ShippingDestination.matches("unknown", "Rest of World")).isFalse();
    }

    @Test
    void checksCountryOnlyForPhysicalRewards() {
        assertThat(failures(newBacker, LAMP, 1, 2, "80")).containsExactly("TIER_NOT_SHIPPED");
        jdbc.update("UPDATE Backer SET country = 'Germany' WHERE user_id = :id", Map.of("id", newBacker));
        assertThat(failures(newBacker, LAMP, 1, TURKEY, "80")).containsExactly("TIER_NOT_SHIPPED");
        assertThat(failures(newBacker, LAMP, 1, 2, "80")).isEmpty();
        assertThat(failures(newBacker, LAMP, 2, TURKEY, "10")).isEmpty();
    }

    @Test
    void campaignLookupExcludesOwnerAndTeam() throws Exception {
        for (int id : List.of(DENIZ, MERT)) {
            mvc.perform(get("/api/pledges/referrers/" + id + "?campaignId=1").with(member(newBacker)))
                    .andExpect(status().isNotFound());
        }
        mvc.perform(get("/api/pledges/referrers/4?campaignId=1").with(member(newBacker)))
                .andExpect(status().isOk());
    }

    // S2 and S3

    @Test
    void acceptsExactlyTheMinimumPlusShipping() throws Exception {
        mvc.perform(post("/api/pledges/check").with(member(newBacker)).contentType(MediaType.APPLICATION_JSON)
                        .content("{\"campaignId\": 1, \"tierNo\": 1, \"regionId\": 1, \"amount\": 55}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true))
                .andExpect(jsonPath("$.checks.length()").value(8));
        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM Pledge WHERE backer_id = :id",
                Map.of("id", newBacker), Integer.class)).isZero();
    }

    @Test
    void rejectsAmountBelowTheMinimumPlusShipping() {
        assertThat(failures(newBacker, LAMP, 1, TURKEY, "54.99")).containsExactly("AMOUNT_TOO_LOW");
    }

    @Test
    void rejectsRegionTheTierDoesNotShipTo() {
        assertThat(failures(newBacker, LAMP, 1, REST_OF_WORLD, "60")).containsExactly("TIER_NOT_SHIPPED");
    }

    @Test
    void requiresAnAddressForPhysicalRewardsOnly() {
        jdbc.update("""
                UPDATE Backer SET street = NULL, city = NULL, postal_code = NULL, country = NULL
                WHERE user_id = :id
                """, Map.of("id", newBacker));
        assertThat(failures(newBacker, LAMP, 1, TURKEY, "55")).containsExactly("SHIPPING_ADDRESS_REQUIRED");
        assertThat(failures(newBacker, LAMP, 2, TURKEY, "10")).isEmpty();
    }

    @Test
    void rejectsSoldOutTier() {
        // Elif and Zeynep hold this tier.
        jdbc.update("UPDATE RewardTier SET quantity_limit = 2 WHERE campaign_id = 1 AND tier_no = 1", Map.of());
        assertThat(failures(newBacker, LAMP, 1, TURKEY, "55")).containsExactly("TIER_SOLD_OUT");
        jdbc.update("UPDATE RewardTier SET quantity_limit = 3 WHERE campaign_id = 1 AND tier_no = 1", Map.of());
        assertThat(failures(newBacker, LAMP, 1, TURKEY, "55")).isEmpty();
    }

    @Test
    void rejectsOwnerAndTeamMember() {
        // The digital tier, because neither of them has an address.
        assertThat(failures(DENIZ, LAMP, 2, TURKEY, "55")).containsExactly("OWN_CAMPAIGN");
        assertThat(failures(MERT, LAMP, 2, TURKEY, "55")).containsExactly("OWN_CAMPAIGN");
    }

    @Test
    void rejectsSecondPledge() {
        assertThat(failures(ELIF, LAMP, 1, TURKEY, "55")).containsExactly("ALREADY_PLEDGED");
    }

    @Test
    void rejectsMoreThanTheBalance() {
        assertThat(failures(newBacker, LAMP, 1, TURKEY, "100")).isEmpty();
        assertThat(failures(newBacker, LAMP, 1, TURKEY, "100.01")).containsExactly("INSUFFICIENT_BALANCE");
    }

    @Test
    void rejectsCampaignThatHasEnded() {
        assertThat(failures(newBacker, ENDED, 1, TURKEY, "50")).containsExactly("CAMPAIGN_NOT_LIVE");
        // Still LIVE because the deadline job has not run yet.
        assertThat(failures(newBacker, insertOverdueLiveCampaign(), 1, TURKEY, "50"))
                .containsExactly("CAMPAIGN_NOT_LIVE");
    }

    @Test
    void rejectsUnknownTarget() {
        assertThatThrownBy(() -> failures(newBacker, 999, 1, TURKEY, "55")).isInstanceOf(NotFoundException.class);
        // A digital tier ships everywhere, but not to a region that does not exist.
        assertThatThrownBy(() -> failures(newBacker, LAMP, 2, 999, "55")).isInstanceOf(NotFoundException.class);
    }

    @Test
    void rejectsSuspendedAccount() {
        jdbc.update("UPDATE Users SET account_status = 'SUSPENDED' WHERE user_id = :id", Map.of("id", newBacker));
        assertThatThrownBy(() -> failures(newBacker, LAMP, 1, TURKEY, "55")).isInstanceOf(ForbiddenException.class);
    }

    // RF1

    @Test
    void findsReferrer() throws Exception {
        mvc.perform(get("/api/pledges/referrers/4").with(member(newBacker)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.referrerName").value("elif"));
    }

    @Test
    void rejectsSelfAdminAndSuspendedReferrers() {
        jdbc.update("UPDATE Users SET account_status = 'SUSPENDED' WHERE user_id = :id", Map.of("id", ELIF));
        for (int referrer : List.of(newBacker, 1, ELIF)) {
            assertThatThrownBy(() -> pledgeService.getReferrer(newBacker, referrer, LAMP))
                    .isInstanceOf(NotFoundException.class);
        }
    }

    // T1: inserts straight into the table, as if the backend checks were skipped.

    @Test
    void triggerAcceptsEligibleBacker() {
        assertThatCode(() -> insertPledge(newBacker, LAMP)).doesNotThrowAnyException();
    }

    @Test
    void triggerRejectsCampaignThatIsNotLive() {
        assertTriggerRejects(newBacker, DRAFT, "is not live");
    }

    @Test
    void triggerRejectsCampaignPastItsDeadline() {
        assertTriggerRejects(newBacker, insertOverdueLiveCampaign(), "is not live");
    }

    @Test
    void triggerRejectsOwner() {
        assertTriggerRejects(DENIZ, LAMP, "cannot back their own campaign");
    }

    @Test
    void triggerRejectsTeamMember() {
        assertTriggerRejects(MERT, LAMP, "cannot back their own campaign");
    }

    private List<String> failures(int backerId, int campaignId, int tierNo, int regionId, String amount) {
        PledgeCheckResponse response = pledgeService.checkPledge(backerId,
                new PledgeCheckRequest(campaignId, tierNo, regionId, new BigDecimal(amount)));
        List<String> failed = response.checks().stream()
                .filter(check -> !check.passed())
                .map(PledgeCheckResponse.Check::code)
                .toList();
        assertThat(response.valid()).isEqualTo(failed.isEmpty());
        return failed;
    }

    private void insertPledge(int backerId, int campaignId) {
        jdbc.update("""
                INSERT INTO Pledge (backer_id, campaign_id, tier_no, region_id, amount)
                VALUES (:backerId, :campaignId, 1, 1, 55.00)
                """, Map.of("backerId", backerId, "campaignId", campaignId));
    }

    private void assertTriggerRejects(int backerId, int campaignId, String message) {
        assertThatThrownBy(() -> insertPledge(backerId, campaignId))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining(message);
    }

    private int insertOverdueLiveCampaign() {
        int campaignId = jdbc.queryForObject("""
                INSERT INTO Campaign (creator_id, category_id, admin_id, title, description, funding_goal,
                                      start_date, deadline, status, decision, review_date)
                VALUES (2, 2, 1, 'Overdue', 'Ended a minute ago.', 100.00,
                        CURRENT_TIMESTAMP - INTERVAL '10 days', CURRENT_TIMESTAMP - INTERVAL '1 minute',
                        'LIVE', 'APPROVED', CURRENT_TIMESTAMP - INTERVAL '10 days')
                RETURNING campaign_id
                """, Map.of(), Integer.class);
        jdbc.update("""
                INSERT INTO RewardTier (campaign_id, tier_no, title, min_amount)
                VALUES (:campaignId, 1, 'Thanks', 10.00)
                """, Map.of("campaignId", campaignId));
        return campaignId;
    }

    private static RequestPostProcessor member(int userId) {
        return authentication(new AuthUser(userId, "member" + userId, AuthUser.Role.MEMBER).toAuthentication());
    }
}
