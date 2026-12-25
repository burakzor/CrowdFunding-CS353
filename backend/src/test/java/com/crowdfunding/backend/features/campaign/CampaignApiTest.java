package com.crowdfunding.backend.features.campaign;

import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.GlobalExceptionHandler;
import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.config.PlatformProperties;
import com.crowdfunding.backend.features.campaign.controller.CampaignController;
import com.crowdfunding.backend.features.campaign.dto.response.CampaignResponse;
import com.crowdfunding.backend.features.campaign.dto.response.InvitationCandidateResponse;
import com.crowdfunding.backend.features.campaign.dto.response.InvitationResponse;
import com.crowdfunding.backend.features.campaign.model.CampaignAccess;
import com.crowdfunding.backend.features.campaign.model.CampaignFilter;
import com.crowdfunding.backend.features.campaign.repository.CampaignRepository;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.features.category.service.CategoryService;
import com.crowdfunding.backend.features.comment.controller.CommentController;
import com.crowdfunding.backend.features.comment.repository.CommentRepository;
import com.crowdfunding.backend.features.comment.service.CommentService;
import com.crowdfunding.backend.features.follow.controller.FollowController;
import com.crowdfunding.backend.features.follow.dto.response.CreatorProfileResponse;
import com.crowdfunding.backend.features.follow.repository.FollowRepository;
import com.crowdfunding.backend.features.follow.service.FollowService;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.features.pledge.service.PledgeReleaseService;
import com.crowdfunding.backend.features.reward.controller.RewardController;
import com.crowdfunding.backend.features.reward.repository.RewardRepository;
import com.crowdfunding.backend.features.reward.service.RewardService;
import com.crowdfunding.backend.features.user.service.UserService;
import com.crowdfunding.backend.security.AuthUser;
import com.crowdfunding.backend.security.SecurityConfig;
import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.authentication;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringJUnitWebConfig(CampaignApiTest.Web.class)
class CampaignApiTest {
    @EnableWebMvc
    @Import({SecurityConfig.class, GlobalExceptionHandler.class, CampaignController.class,
            CampaignService.class, RewardController.class, RewardService.class,
            CommentController.class, CommentService.class, FollowController.class, FollowService.class})
    static class Web {
        @Bean
        PlatformProperties properties() {
            return new PlatformProperties(null, null, "http://localhost:3000");
        }
    }

    @MockitoBean CampaignRepository campaigns;
    @MockitoBean RewardRepository rewards;
    @MockitoBean CommentRepository comments;
    @MockitoBean FollowRepository follows;
    @MockitoBean NotificationService alerts;
    @MockitoBean PledgeReleaseService releases;
    @MockitoBean UserService users;
    @MockitoBean CategoryService categories;

    private static final String TIER = """
            {"title":"Supporter","minAmount":10.50,"items":[{"itemId":11,"quantity":1}]}
            """;
    private MockMvc mvc;

    @BeforeEach
    void setup(@Autowired WebApplicationContext context) {
        mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    }

    private static RequestPostProcessor member(int id) {
        return authentication(new AuthUser(id, "member" + id, AuthUser.Role.MEMBER).toAuthentication());
    }

    private static RequestPostProcessor admin() {
        return authentication(new AuthUser(1, "admin", AuthUser.Role.ADMIN).toAuthentication());
    }

    @Test
    void exploreBindsFiltersAndReturnsTotal() throws Exception {
        var filter = new CampaignFilter("lamp", 3, 50, 99, 7, "ENDING_SOON", 1, 12);
        when(campaigns.explore(filter)).thenReturn(PageResponse.of(List.of(), 1, 12, 10L));
        mvc.perform(get("/api/campaigns").param("q", "lamp").param("categoryId", "3")
                .param("minProgress", "50").param("maxProgress", "99").param("daysLeft", "7")
                .param("sort", "ENDING_SOON").param("page", "1").param("size", "12"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.total").value(10));
        mvc.perform(get("/api/campaigns").param("size", "0")).andExpect(status().isBadRequest());
    }

    @Test
    void creatorProfileUsesPublicCampaignsEvenWhenViewedByTheOwner() throws Exception {
        var published = new CampaignResponse(12, 2, 1, "Lamp", "Desk lamp", BigDecimal.TEN, "SUCCESSFUL",
                null, null, BigDecimal.TEN, 1L, 100, 0, "Tech", null, "maker", null, 1L, null);
        when(campaigns.publicCampaigns(2)).thenReturn(List.of(published));

        mvc.perform(get("/api/creators/2/campaigns")).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].creatorId").value(2))
                .andExpect(jsonPath("$[0].status").value("SUCCESSFUL"));
        mvc.perform(get("/api/creators/2/campaigns").with(member(2))).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].campaignId").value(12));
        verify(campaigns, times(2)).publicCampaigns(2);
        verifyNoMoreInteractions(campaigns);
    }

    @Test
    void emptyProfileAndMissingCreatorAreDistinct() throws Exception {
        when(campaigns.creatorExists(2)).thenReturn(true);
        mvc.perform(get("/api/creators/2/campaigns")).andExpect(status().isOk())
                .andExpect(content().string("[]"));
        mvc.perform(get("/api/creators/99/campaigns")).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CREATOR_NOT_FOUND"));
    }

    @Test
    void onlyTheInvitationOwnerCanSearchEvenForPublicCampaigns() throws Exception {
        String url = "/api/campaigns/9/invitations/search";
        when(campaigns.access(9, 3, false)).thenReturn(new CampaignAccess(2, "LIVE", true, true));
        when(campaigns.access(9, 4, false)).thenReturn(new CampaignAccess(2, "LIVE", false, false));

        mvc.perform(get(url).param("q", "alex")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("LOGIN_REQUIRED"));
        verifyNoInteractions(campaigns);
        for (int viewer : List.of(3, 4)) {
            mvc.perform(get(url).param("q", "alex").with(member(viewer))).andExpect(status().isForbidden())
                    .andExpect(jsonPath("$.code").value("CAMPAIGN_OWNER_REQUIRED"));
        }
        verify(campaigns, never()).searchInvitees(anyInt(), anyInt(), anyString());
    }

    @Test
    void candidateSearchRejectsBlankOrUnboundedQueries() throws Exception {
        String url = "/api/campaigns/9/invitations/search";
        when(campaigns.access(9, 2, false)).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        mvc.perform(get(url).with(member(2))).andExpect(status().isBadRequest());
        for (String query : List.of("   ", "x", "a".repeat(256))) {
            mvc.perform(get(url).with(member(2)).param("q", query)).andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.code").value("INVALID_INVITATION_QUERY"));
        }
        verify(campaigns, never()).searchInvitees(anyInt(), anyInt(), anyString());
    }

    @Test
    void ownerCanFindByUserNameOrEmailAndInviteByReturnedMemberId() throws Exception {
        String invitations = "/api/campaigns/9/invitations";
        when(campaigns.access(eq(9), eq(2), anyBoolean())).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        var candidate = new InvitationCandidateResponse(7, "alex");
        for (String query : List.of("ale", "Alex@example.org")) {
            when(campaigns.searchInvitees(9, 2, query)).thenReturn(List.of(candidate));
            mvc.perform(get(invitations + "/search").with(member(2)).param("q", " " + query + " "))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$[0].memberId").value(7))
                    .andExpect(jsonPath("$[0].userName").value("alex"))
                    .andExpect(jsonPath("$[0].email").doesNotExist())
                    .andExpect(jsonPath("$[0].userEmail").doesNotExist());
        }
        when(campaigns.activeMemberExists(7)).thenReturn(true);
        when(campaigns.invite(9, 7, "DESIGNER")).thenReturn(new InvitationResponse(9, "Lamp", 7, "DESIGNER", "PENDING"));
        mvc.perform(post(invitations + "/7").with(member(2)).param("role", "DESIGNER"))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.memberId").value(7));
        verify(campaigns).access(9, 2, true);
        verify(alerts).notify(eq(7), eq(9), eq(NotificationType.ADDED_TO_TEAM), anyString());
    }

    @Test
    void draftAndItsRewardsArePrivate() throws Exception {
        when(campaigns.access(eq(9), anyInt(), eq(false))).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        mvc.perform(get("/api/campaigns/9")).andExpect(status().isNotFound());
        mvc.perform(get("/api/campaigns/9/tiers").with(member(5))).andExpect(status().isNotFound());
        mvc.perform(get("/api/campaigns/9/items").with(member(2))).andExpect(status().isOk());
        verify(rewards).items(9, true);
    }

    @Test
    void onlyAcceptedManagerOrOwnerCanCreateTier() throws Exception {
        when(campaigns.access(9, 3, true)).thenReturn(new CampaignAccess(2, "DRAFT", true, true));
        when(campaigns.access(9, 4, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, true));
        when(campaigns.access(9, 5, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        when(rewards.save(eq(9), isNull(), any())).thenReturn(1);
        String url = "/api/campaigns/9/tiers";
        mvc.perform(post(url).contentType(APPLICATION_JSON).content(TIER)).andExpect(status().isUnauthorized());
        for (int uid : List.of(4, 5)) {
            mvc.perform(post(url).with(member(uid)).contentType(APPLICATION_JSON).content(TIER))
                    .andExpect(status().isForbidden());
        }
        mvc.perform(post(url).with(member(3)).contentType(APPLICATION_JSON).content(TIER))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.tierNo").value(1));
        verify(rewards).save(eq(9), isNull(), any());
    }

    @Test
    void invalidTierFailsBeforeDatabaseAccess() throws Exception {
        mvc.perform(post("/api/campaigns/9/tiers").with(member(2)).contentType(APPLICATION_JSON)
                .content(TIER.replace("10.50", "-1"))).andExpect(status().isBadRequest());
        verifyNoInteractions(rewards, campaigns);
    }

    @Test
    void reviewRequiresAJsonBoolean() throws Exception {
        for (String value : new String[]{"2", "-1", "0", "1", "\"true\"", "\"false\"", "null"}) {
            mvc.perform(post("/api/admin/campaigns/9/review").with(admin()).contentType(APPLICATION_JSON)
                            .content("{\"approve\":" + value + ",\"reason\":\"reason\"}"))
                    .andExpect(status().isBadRequest());
        }
        verify(campaigns, never()).review(anyInt(), anyInt(), any());
    }

    @Test
    void adminReviewChecksRoleReasonAndTeamNotification() throws Exception {
        String url = "/api/admin/campaigns/9/review";
        String approval = "{\"approve\":true}";
        when(campaigns.access(9, 1, true)).thenReturn(new CampaignAccess(2, "PENDING_REVIEW", false, false));
        mvc.perform(post(url).with(member(2)).contentType(APPLICATION_JSON).content(approval))
                .andExpect(status().isForbidden());
        mvc.perform(post(url).with(admin()).contentType(APPLICATION_JSON).content("{\"approve\":false}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post(url).with(admin()).contentType(APPLICATION_JSON).content(approval))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
        verify(campaigns).review(eq(9), eq(1), any());
        verify(alerts).notifyTeam(eq(9), eq(NotificationType.CAMPAIGN_APPROVED), anyString());
        verifyNoMoreInteractions(alerts);
    }

    @Test
    void commentTagsNotifyOtherMembersJustOnce() throws Exception {
        when(campaigns.access(9, 4, false)).thenReturn(new CampaignAccess(2, "LIVE", false, false));
        when(comments.areTeamMembers(9, Set.of(4, 5))).thenReturn(true);
        when(comments.add(eq(9), eq(4), any())).thenReturn(33);
        mvc.perform(post("/api/campaigns/9/comments").with(member(4)).contentType(APPLICATION_JSON)
                .content("""
                        {"content":"Question","tags":[4,5,5]}
                        """)).andExpect(status().isCreated()).andExpect(jsonPath("$.commentId").value(33));
        verify(comments).tag(33, 5);
        verify(alerts).notify(eq(5), eq(9), eq(NotificationType.TAGGED_IN_COMMENT), anyString());
        verifyNoMoreInteractions(alerts);
    }

    @Test
    void followUsesSessionIdentityAndAllowsPublicProfile() throws Exception {
        when(follows.creatorExists(2)).thenReturn(true);
        when(follows.profile(2, 0)).thenReturn(new CreatorProfileResponse("maker", "Maker Name", "bio", 10L, false));
        mvc.perform(get("/api/creators/2")).andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Maker Name"))
                .andExpect(jsonPath("$.following").value(false));
        mvc.perform(put("/api/creators/2/follow").with(member(2))).andExpect(status().isBadRequest());
        mvc.perform(put("/api/creators/2/follow").with(member(4))).andExpect(status().isNoContent());
        verify(follows).follow(4, 2);
        mvc.perform(delete("/api/creators/2/follow").with(member(4))).andExpect(status().isNoContent());
        verify(follows).remove(4, 2);
    }

    @Test
    void outsiderOrPendingInviteCannotBeTaggedEvenAlongsideAValidMember() throws Exception {
        when(campaigns.access(9, 4, false)).thenReturn(new CampaignAccess(2, "LIVE", false, false));
        when(comments.areTeamMembers(9, Set.of(5, 6))).thenReturn(false);
        mvc.perform(post("/api/campaigns/9/comments").with(member(4)).contentType(APPLICATION_JSON)
                .content("""
                        {"content":"Question","tags":[5,6]}
                        """)).andExpect(status().is(422)).andExpect(jsonPath("$.code").value("INVALID_COMMENT_TAG"));
        verify(comments).areTeamMembers(9, Set.of(5, 6));
        verifyNoMoreInteractions(comments);
        verifyNoInteractions(alerts);
    }

    @Test
    void pendingInviteShowsTitleButNotTheDraft() throws Exception {
        when(campaigns.invitations(5)).thenReturn(List.of(new InvitationResponse(9, "Lamp", 5, "MANAGER", "PENDING")));
        when(campaigns.access(9, 5, false)).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        mvc.perform(get("/api/me/invitations").with(member(5))).andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Lamp")).andExpect(jsonPath("$[0].description").doesNotExist());
        mvc.perform(get("/api/campaigns/9").with(member(5))).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CAMPAIGN_NOT_FOUND"));
    }

    @Test
    void rejectionNotifiesTheWholeTeamOnce() throws Exception {
        when(campaigns.access(9, 1, true)).thenReturn(new CampaignAccess(2, "PENDING_REVIEW", false, false));
        mvc.perform(post("/api/admin/campaigns/9/review").with(admin()).contentType(APPLICATION_JSON)
                .content("""
                        {"approve":false,"reason":"Explain costs"}
                        """)).andExpect(status().isNoContent());
        verify(alerts).notifyTeam(9, NotificationType.CAMPAIGN_REJECTED, "Explain costs");
        verifyNoMoreInteractions(alerts);
    }

    @Test
    void eligibilityRequiresAuthenticationBeforeLookingUpTheCampaign() throws Exception {
        mvc.perform(get("/api/campaigns/9/eligibility")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("LOGIN_REQUIRED"));
        verifyNoInteractions(campaigns);
    }

    @Test
    void unknownCreatorAndInvalidInviteesReturnNotFound() throws Exception {
        when(campaigns.access(9, 2, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        for (int memberId : List.of(1, 999)) {
            mvc.perform(post("/api/campaigns/9/invitations/" + memberId).param("role", "MANAGER").with(member(2)))
                    .andExpect(status().isNotFound()).andExpect(jsonPath("$.code").value("MEMBER_NOT_FOUND"));
        }
        mvc.perform(put("/api/creators/5/follow").with(member(2))).andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("CREATOR_NOT_FOUND"));
        verify(follows, never()).follow(anyInt(), anyInt());
        verify(campaigns, never()).invite(anyInt(), anyInt(), anyString());
        verifyNoInteractions(alerts);
    }

    @Test
    void blankPhysicalLinkAndMissingDescriptionAreNull() throws Exception {
        when(campaigns.access(9, 2, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        when(rewards.saveItem(eq(9), isNull(), any())).thenReturn(17);
        mvc.perform(post("/api/campaigns/9/items").with(member(2)).contentType(APPLICATION_JSON)
                .content("""
                        {"name":"Lamp","weight":1.25,"link":"","shipping":[
                         {"regionId":1,"cost":5,"estimatedDeliveryDate":"2099-05-10"}]}
                        """)).andExpect(status().isCreated()).andExpect(jsonPath("$.itemId").value(17));
        verify(rewards).saveItem(eq(9), isNull(), argThat(item -> item.link() == null && item.description() == null));
    }

    @Test
    void createCampaignReturnsNamedIdAndEditHasNoBody() throws Exception {
        String draft = """
                {"categoryId":2,"description":"Compact lamp","title":"Lamp","fundingGoal":500,
                 "deadline":"2099-04-10T12:00:00Z"}
                """;
        when(campaigns.save(eq(2), eq(0), any())).thenReturn(9);
        when(campaigns.access(9, 2, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        mvc.perform(post("/api/campaigns").with(member(2)).contentType(APPLICATION_JSON).content(draft))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.campaignId").value(9));
        mvc.perform(put("/api/campaigns/9").with(member(2)).contentType(APPLICATION_JSON).content(draft))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
    }
    @Test
    void onlyAnAdminCanSuspend() throws Exception {
        String url = "/api/admin/campaigns/9/suspend";
        mvc.perform(post(url)).andExpect(status().isUnauthorized());
        mvc.perform(post(url).with(member(2))).andExpect(status().isForbidden());
        verifyNoInteractions(campaigns, releases, alerts);
        mvc.perform(post(url).with(admin())).andExpect(status().isNoContent());
        verify(campaigns).transition(9, "SUSPENDED");
        verify(releases).releasePledges(eq(9), eq(NotificationType.CAMPAIGN_SUSPENDED), anyString());
        verify(alerts).notifyTeam(eq(9), eq(NotificationType.CAMPAIGN_SUSPENDED), anyString());
        verifyNoMoreInteractions(alerts);
    }

    @Test
    void emptyTierIsRejectedOnCreateAndEdit() throws Exception {
        String empty = """
                {"title":"Empty","minAmount":15,"items":[]}
                """;
        String url = "/api/campaigns/9/tiers";
        mvc.perform(post(url).with(member(2)).contentType(APPLICATION_JSON).content(empty))
                .andExpect(status().isBadRequest());
        mvc.perform(put(url + "/1").with(member(2)).contentType(APPLICATION_JSON).content(empty))
                .andExpect(status().isBadRequest());
        verifyNoInteractions(rewards, campaigns);
    }

    @Test
    void undeliverableTierCannotBeSavedSubmittedOrApproved() throws Exception {
        when(campaigns.access(9, 2, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        when(campaigns.access(9, 1, true)).thenReturn(new CampaignAccess(2, "PENDING_REVIEW", false, false));
        when(rewards.save(eq(9), isNull(), any())).thenReturn(3);
        doThrow(new ConflictException("INVALID_REWARD_TIERS", "No shared region"))
                .when(rewards).requireDeliverableTiers(eq(9), any(), isNull());
        mvc.perform(post("/api/campaigns/9/tiers").with(member(2)).contentType(APPLICATION_JSON).content(TIER))
                .andExpect(status().isConflict()).andExpect(jsonPath("$.code").value("INVALID_REWARD_TIERS"));
        verify(rewards).requireDeliverableTiers(9, 3, null);
        mvc.perform(post("/api/campaigns/9/submit").with(member(2))).andExpect(status().isConflict());
        mvc.perform(post("/api/admin/campaigns/9/review").with(admin()).contentType(APPLICATION_JSON)
                .content("""
                        {"approve":true}
                        """)).andExpect(status().isConflict());
        verify(rewards, times(2)).requireDeliverableTiers(9, null, null);
        verify(campaigns, never()).submit(9);
        verify(campaigns, never()).review(anyInt(), anyInt(), any());
        verifyNoInteractions(alerts);
    }

    @Test
    void editorCanRepairGoalsButCannotChangeLiveOnes() throws Exception {
        when(campaigns.access(9, 3, true)).thenReturn(new CampaignAccess(2, "REJECTED", true, true));
        when(campaigns.access(9, 4, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, true));
        when(campaigns.access(9, 2, true)).thenReturn(new CampaignAccess(2, "LIVE", false, false));
        String url = "/api/campaigns/9/goals/3";
        String goal = """
                {"description":"Extra color","targetAmount":2000}
                """;
        mvc.perform(put(url).with(member(3)).contentType(APPLICATION_JSON).content(goal))
                .andExpect(status().isNoContent());
        mvc.perform(delete(url).with(member(3))).andExpect(status().isNoContent());
        mvc.perform(delete(url).with(member(4))).andExpect(status().isForbidden());
        mvc.perform(put(url).with(member(2)).contentType(APPLICATION_JSON).content(goal))
                .andExpect(status().isConflict());
        verify(campaigns).editGoal(eq(9), eq(3), any());
        verify(campaigns).deleteGoal(9, 3);
    }

    @Test
    void teamCanSeeItemLinksButPublicAndOtherMembersCannot() throws Exception {
        when(campaigns.access(eq(9), anyInt(), eq(false))).thenReturn(new CampaignAccess(2, "LIVE", false, false));
        when(campaigns.access(9, 3, false)).thenReturn(new CampaignAccess(2, "LIVE", false, true));
        String url = "/api/campaigns/9/items";
        mvc.perform(get(url)).andExpect(status().isOk());
        mvc.perform(get(url).with(member(4))).andExpect(status().isOk());
        mvc.perform(get(url).with(member(2))).andExpect(status().isOk());
        mvc.perform(get(url).with(member(3))).andExpect(status().isOk());
        verify(rewards, times(2)).items(9, false);
        verify(rewards, times(2)).items(9, true);
    }

    @Test
    void itemChangesRequireAnEditorAndRecheckAffectedTiers() throws Exception {
        when(campaigns.access(9, 2, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, false));
        when(campaigns.access(9, 4, true)).thenReturn(new CampaignAccess(2, "DRAFT", false, true));
        String url = "/api/campaigns/9/items/7";
        String item = """
                {"name":"Guide","link":"https://example.org/guide","shipping":[]}
                """;
        mvc.perform(put(url).with(member(4)).contentType(APPLICATION_JSON).content(item))
                .andExpect(status().isForbidden());
        mvc.perform(delete(url).with(member(4))).andExpect(status().isForbidden());
        verifyNoInteractions(rewards);
        mvc.perform(put(url).with(member(2)).contentType(APPLICATION_JSON).content(item))
                .andExpect(status().isNoContent());
        mvc.perform(delete(url).with(member(2))).andExpect(status().isNoContent());
        verify(rewards).saveItem(eq(9), eq(7), any());
        verify(rewards).requireDeliverableTiers(9, null, 7);
        verify(rewards).deleteItem(9, 7);
    }

    @Test
    void ownerIsATagTarget() throws Exception {
        when(campaigns.access(9, 4, false)).thenReturn(new CampaignAccess(2, "LIVE", false, false));
        when(comments.areTeamMembers(9, Set.of(2))).thenReturn(true);
        when(comments.add(eq(9), eq(4), any())).thenReturn(37);
        mvc.perform(post("/api/campaigns/9/comments").with(member(4)).contentType(APPLICATION_JSON)
                .content("""
                        {"content":"Question for the owner","tags":[2]}
                        """)).andExpect(status().isCreated());
        verify(comments).tag(37, 2);
        verify(alerts).notify(eq(2), eq(9), eq(NotificationType.TAGGED_IN_COMMENT), anyString());
    }
}
