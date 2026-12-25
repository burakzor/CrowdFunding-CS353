package com.crowdfunding.backend.features.campaign;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.crowdfunding.backend.security.AuthUser;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

/** Runs on a database filled with seed.sql; every test rolls back. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@AutoConfigureMockMvc
@Transactional
class PendingInvitationTests {

    private static final int DRAFT = 3;
    private static final int ELIF = 4;
    private static final int CAN = 5;
    private static final String URL = "/api/campaigns/" + DRAFT + "/invitations";

    @Autowired
    private MockMvc mvc;

    @Autowired
    private NamedParameterJdbcTemplate jdbc;

    private int owner;

    @BeforeEach
    void invite() throws Exception {
        owner = jdbc.queryForObject("SELECT creator_id FROM Campaign WHERE campaign_id = :id",
                Map.of("id", DRAFT), Integer.class);
        mvc.perform(post(URL + "/" + ELIF).param("role", "MANAGER").with(member(owner)))
                .andExpect(status().isCreated());
        mvc.perform(post(URL + "/" + CAN).param("role", "DESIGNER").with(member(owner)))
                .andExpect(status().isCreated());
    }

    @Test
    void ownerSeesPendingInvitations() throws Exception {
        mvc.perform(get(URL).with(member(owner))).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].memberId").value(ELIF))
                .andExpect(jsonPath("$[0].userName").value("elif"))
                .andExpect(jsonPath("$[0].fullName").isNotEmpty())
                .andExpect(jsonPath("$[0].role").value("MANAGER"))
                .andExpect(jsonPath("$[0].invitedAt").isNotEmpty())
                .andExpect(jsonPath("$[0].userEmail").doesNotExist());
    }

    @ParameterizedTest
    @ValueSource(strings = {"SUSPENDED", "FAILED", "SUCCESSFUL"})
    void closedCampaignLeavesBothPendingLists(String closed) throws Exception {
        for (String status : new String[]{"PENDING_REVIEW", "LIVE", closed}) {
            jdbc.update("""
                    UPDATE Campaign SET status = :status, decision = 'APPROVED', admin_id = 1,
                        review_date = CURRENT_TIMESTAMP, start_date = CURRENT_TIMESTAMP - INTERVAL '1 day',
                        deadline = CURRENT_TIMESTAMP + INTERVAL '1 day'
                    WHERE campaign_id = :id
                    """, Map.of("id", DRAFT, "status", status));
        }
        mvc.perform(get(URL).with(member(owner))).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get("/api/me/invitations").with(member(ELIF))).andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.campaignId == 3)]").isEmpty());
    }

    @Test
    void answeredInvitationsLeaveTheList() throws Exception {
        answer(ELIF, true);
        answer(CAN, false);
        mvc.perform(get(URL).with(member(owner))).andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
        // A declined member can be invited again.
        mvc.perform(post(URL + "/" + CAN).param("role", "OTHER").with(member(owner)))
                .andExpect(status().isCreated());
        mvc.perform(get(URL).with(member(owner)))
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].role").value("OTHER"));
    }

    @Test
    void onlyTheOwnerSeesThem() throws Exception {
        answer(ELIF, true);
        // Neither a manager of the team nor an invited member.
        for (int viewer : new int[] {ELIF, CAN}) {
            mvc.perform(get(URL).with(member(viewer))).andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.code").value("CAMPAIGN_OWNER_REQUIRED"));
        }
        mvc.perform(get(URL)).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("LOGIN_REQUIRED"));
        mvc.perform(get("/api/campaigns/999/invitations").with(member(owner))).andExpect(status().isNotFound());
    }

    private void answer(int memberId, boolean accept) throws Exception {
        mvc.perform(put("/api/me/invitations/" + DRAFT).param("accept", String.valueOf(accept))
                .with(member(memberId))).andExpect(status().isNoContent());
    }

    private static RequestPostProcessor member(int userId) {
        return authentication(new AuthUser(userId, "member" + userId, AuthUser.Role.MEMBER).toAuthentication());
    }
}
