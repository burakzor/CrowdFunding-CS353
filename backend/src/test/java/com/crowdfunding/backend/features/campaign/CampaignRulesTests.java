package com.crowdfunding.backend.features.campaign;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.security.AuthUser;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/** Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class CampaignRulesTests {

    private static final int LAMP = 1;      // LIVE, owned by Deniz
    private static final int DRAFT = 3;     // DRAFT without tiers, owned by Deniz
    private static final int FINISHED = 5;  // SUCCESSFUL, owned by Mert
    private static final int DENIZ = 2;
    private static final int MERT = 3;
    private static final int CAN = 5;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    // Search

    @ParameterizedTest
    @ValueSource(strings = {"%", "_", "L%p"})
    void searchTreatsWildcardsAsText(String query) throws Exception {
        search(query).andExpect(jsonPath("$.total").value(0)).andExpect(jsonPath("$.items.length()").value(0));
    }

    @Test
    void searchIgnoresCaseAndReadsTheDescription() throws Exception {
        search("lUMO").andExpect(jsonPath("$.total").value(1)).andExpect(jsonPath("$.items[0].campaignId").value(LAMP));
        search("DUNGEON CRAWLER").andExpect(jsonPath("$.total").value(1));
        search("").andExpect(jsonPath("$.total").value(2));
    }

    // Digital links

    @ParameterizedTest
    @ValueSource(strings = {"javascript:alert(1)", "JavaScript://example.com/%0aalert(1)", "data:text/html,hi",
            "ftp://example.com/a", "example.com/a", "https:///a", "https://example.com/a b"})
    void digitalLinkMustBeAWebAddress(String link) throws Exception {
        addDigitalItem(link).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DOWNLOAD_LINK"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"https://example.com/a.pdf?x=1", "HTTP://example.com", " https://example.com/a "})
    void webAddressesAreAccepted(String link) throws Exception {
        addDigitalItem(link).andExpect(status().isCreated());
    }

    // Funding goal and stretch goals

    @Test
    void fundingGoalStaysBelowTheStretchGoals() throws Exception {
        mvc.perform(post("/api/campaigns/" + DRAFT + "/goals").with(member(DENIZ)).contentType(APPLICATION_JSON)
                .content("{\"description\": \"Case\", \"targetAmount\": 9000}")).andExpect(status().isCreated());
        for (String goal : new String[] {"9000", "9000.01"}) {
            edit(goal, now().plusDays(20)).andExpect(status().isConflict())
                    .andExpect(jsonPath("$.code").value("INVALID_FUNDING_GOAL"));
        }
        edit("8999.99", now().plusDays(20)).andExpect(status().isNoContent());
    }

    // Campaign length

    @Test
    void campaignRunsBetweenOneAndSixtyDays() throws Exception {
        addTier(now().plusDays(200));
        for (OffsetDateTime deadline : new OffsetDateTime[] {now().plusHours(23), now().plusDays(60).plusHours(1)}) {
            edit("8000", deadline).andExpect(status().isNoContent());
            submit().andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("CAMPAIGN_NOT_READY"));
        }
        edit("8000", now().plusDays(1).plusHours(1)).andExpect(status().isNoContent());
        submit().andExpect(status().isNoContent());
    }

    @Test
    void lastDayOfTheFormCanBeSubmittedAndApproved() throws Exception {
        addTier(now().plusDays(200));
        // The form sends the end of the UTC day; day 59 is the last one inside 60 * 24 hours.
        edit("8000", now().plusDays(59).withHour(23).withMinute(59).withSecond(59)).andExpect(status().isNoContent());
        submit().andExpect(status().isNoContent());
        mvc.perform(post("/api/admin/campaigns/" + DRAFT + "/review").with(admin()).contentType(APPLICATION_JSON)
                .content("{\"approve\": true}")).andExpect(status().isNoContent());
    }

    // Delivery dates

    @Test
    void deliveryMustBeAfterTheDeadlineDay() throws Exception {
        OffsetDateTime deadline = now().plusDays(20);
        addTier(deadline);
        edit("8000", deadline).andExpect(status().isNoContent());
        submit().andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("DELIVERY_BEFORE_DEADLINE"));
        // Moving the deadline is enough, because the rule is checked when the campaign is submitted.
        edit("8000", deadline.minusDays(1)).andExpect(status().isNoContent());
        submit().andExpect(status().isNoContent());
    }

    // Team invitations

    @ParameterizedTest
    @ValueSource(strings = {"SUCCESSFUL", "FAILED", "SUSPENDED"})
    void nobodyJoinsTheTeamOfAFinishedCampaign(String campaignStatus) throws Exception {
        jdbc.update("INSERT INTO TeamInvitation (campaign_id, member_id, role) VALUES (:id, :member, 'OTHER')",
                Map.of("id", FINISHED, "member", DENIZ));
        jdbc.update("UPDATE Campaign SET status = :status WHERE campaign_id = :id",
                Map.of("status", campaignStatus, "id", FINISHED));
        int newMember = newMember();
        invite(FINISHED, MERT, newMember).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CAMPAIGN_NOT_EDITABLE"));
        answer(FINISHED, DENIZ, true).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CAMPAIGN_NOT_EDITABLE"));
        answer(FINISHED, DENIZ, false).andExpect(status().isNoContent());
    }

    @Test
    void liveCampaignsCanStillGrowTheirTeam() throws Exception {
        int newMember = newMember();
        invite(LAMP, DENIZ, newMember).andExpect(status().isCreated());
        answer(LAMP, newMember, true).andExpect(status().isNoContent());
    }

    @Test
    void backersAreNotInvitedAndTheirOldInvitationDisappears() throws Exception {
        int backer = jdbc.queryForObject("SELECT MIN(backer_id) FROM Pledge WHERE campaign_id = :id",
                Map.of("id", LAMP), Integer.class);
        invite(LAMP, DENIZ, backer).andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("BACKER_ON_TEAM"));

        jdbc.update("INSERT INTO TeamInvitation (campaign_id, member_id, role) VALUES (:id, :member, 'OTHER')",
                Map.of("id", LAMP, "member", backer));
        mvc.perform(get("/api/me/invitations").with(member(backer))).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.campaignId == " + LAMP + ")]").isEmpty());
        mvc.perform(get("/api/campaigns/" + LAMP + "/invitations").with(member(DENIZ))).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.memberId == " + backer + ")]").isEmpty());
    }

    // Eligibility

    @Test
    void administratorsAreNotEligibleToBack() throws Exception {
        mvc.perform(get("/api/campaigns/" + LAMP + "/eligibility").with(admin())).andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("MEMBER_REQUIRED"));
        mvc.perform(get("/api/campaigns/" + LAMP + "/eligibility").with(member(CAN))).andExpect(status().isOk())
                .andExpect(jsonPath("$.campaignIsLive").value(true));
    }

    private ResultActions search(String query) throws Exception {
        return mvc.perform(get("/api/campaigns").param("q", query)).andExpect(status().isOk());
    }

    private ResultActions addDigitalItem(String link) throws Exception {
        return mvc.perform(post("/api/campaigns/" + DRAFT + "/items").with(member(DENIZ)).contentType(APPLICATION_JSON)
                .content("{\"name\": \"File\", \"link\": \"" + link + "\", \"shipping\": []}"));
    }

    /** One tier with a physical item that arrives on the given day. */
    private void addTier(OffsetDateTime delivery) throws Exception {
        mvc.perform(post("/api/campaigns/" + DRAFT + "/items").with(member(DENIZ)).contentType(APPLICATION_JSON)
                .content("""
                        {"name": "Synth", "weight": 0.2, "shipping": [
                         {"regionId": 1, "cost": 5, "estimatedDeliveryDate": "%s"}]}
                        """.formatted(delivery.toLocalDate()))).andExpect(status().isCreated());
        int itemId = jdbc.queryForObject("SELECT MAX(item_id) FROM RewardItem", Map.of(), Integer.class);
        mvc.perform(post("/api/campaigns/" + DRAFT + "/tiers").with(member(DENIZ)).contentType(APPLICATION_JSON)
                .content("""
                        {"title": "Synth", "minAmount": 50, "items": [{"itemId": %d, "quantity": 1}]}
                        """.formatted(itemId))).andExpect(status().isCreated());
    }

    private ResultActions edit(String goal, OffsetDateTime deadline) throws Exception {
        return mvc.perform(put("/api/campaigns/" + DRAFT).with(member(DENIZ)).contentType(APPLICATION_JSON)
                .content("""
                        {"title": "Pocket Synth", "description": "A synthesizer", "categoryId": 2,
                         "fundingGoal": %s, "deadline": "%s"}
                        """.formatted(goal, deadline)));
    }

    private ResultActions submit() throws Exception {
        return mvc.perform(post("/api/campaigns/" + DRAFT + "/submit").with(member(DENIZ)));
    }

    private ResultActions invite(int campaignId, int owner, int memberId) throws Exception {
        return mvc.perform(post("/api/campaigns/" + campaignId + "/invitations/" + memberId)
                .param("role", "OTHER").with(member(owner)));
    }

    private ResultActions answer(int campaignId, int memberId, boolean accept) throws Exception {
        return mvc.perform(put("/api/me/invitations/" + campaignId).param("accept", String.valueOf(accept))
                .with(member(memberId)));
    }

    /** A member without pledges, teams or invitations. */
    private int newMember() {
        int userId = jdbc.queryForObject("""
                INSERT INTO Users (user_name, user_email, password, full_name)
                VALUES ('newcomer', 'newcomer@example.com', 'x', 'New Comer') RETURNING user_id
                """, Map.of(), Integer.class);
        jdbc.update("INSERT INTO Member (user_id) VALUES (:id)", Map.of("id", userId));
        return userId;
    }

    private static OffsetDateTime now() {
        return OffsetDateTime.now(ZoneOffset.UTC);
    }

    private static RequestPostProcessor member(int userId) {
        return authentication(new AuthUser(userId, "member" + userId, AuthUser.Role.MEMBER).toAuthentication());
    }

    private static RequestPostProcessor admin() {
        return authentication(new AuthUser(1, "admin", AuthUser.Role.ADMIN).toAuthentication());
    }
}
