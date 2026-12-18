package com.crowdfunding.backend.features.campaign;

import com.crowdfunding.backend.common.exception.GlobalExceptionHandler;
import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.config.PlatformProperties;
import com.crowdfunding.backend.features.campaign.controller.CampaignController;
import com.crowdfunding.backend.features.campaign.dto.CampaignData.Access;
import com.crowdfunding.backend.features.campaign.dto.CampaignData.Filter;
import com.crowdfunding.backend.features.campaign.repository.CampaignRepository;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.features.comment.controller.CommentController;
import com.crowdfunding.backend.features.comment.repository.CommentRepository;
import com.crowdfunding.backend.features.comment.service.CommentService;
import com.crowdfunding.backend.features.follow.controller.FollowController;
import com.crowdfunding.backend.features.follow.dto.FollowData.Profile;
import com.crowdfunding.backend.features.follow.repository.FollowRepository;
import com.crowdfunding.backend.features.follow.service.FollowService;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.features.reward.controller.RewardController;
import com.crowdfunding.backend.features.reward.repository.RewardRepository;
import com.crowdfunding.backend.features.reward.service.RewardService;
import com.crowdfunding.backend.features.user.service.UserService;
import com.crowdfunding.backend.security.AuthUser;
import com.crowdfunding.backend.security.SecurityConfig;
import java.util.List;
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
    @MockitoBean UserService users;

    private static final String TIER = """
            {"title":"Supporter","minAmount":10.50,"items":[]}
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
        var filter = new Filter("lamp", 3, 50, 99, 7, "ENDING_SOON", 1, 12);
        when(campaigns.explore(filter)).thenReturn(PageResponse.of(List.of(), 1, 12, 10L));
        mvc.perform(get("/api/campaigns").param("q", "lamp").param("categoryId", "3")
                .param("minProgress", "50").param("maxProgress", "99").param("daysLeft", "7")
                .param("sort", "ENDING_SOON").param("page", "1").param("size", "12"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.total").value(10));
        mvc.perform(get("/api/campaigns").param("size", "0")).andExpect(status().isBadRequest());
    }

    @Test
    void draftAndItsRewardsArePrivate() throws Exception {
        when(campaigns.access(eq(9), anyInt(), eq(false))).thenReturn(new Access(2, "DRAFT", false, false));
        mvc.perform(get("/api/campaigns/9")).andExpect(status().isNotFound());
        mvc.perform(get("/api/campaigns/9/tiers").with(member(5))).andExpect(status().isNotFound());
        mvc.perform(get("/api/campaigns/9/items").with(member(2))).andExpect(status().isOk());
        verify(rewards).items(9);
    }

    @Test
    void onlyAcceptedManagerOrOwnerCanCreateTier() throws Exception {
        when(campaigns.access(9, 3, true)).thenReturn(new Access(2, "DRAFT", true, true));
        when(campaigns.access(9, 4, true)).thenReturn(new Access(2, "DRAFT", false, true));
        when(campaigns.access(9, 5, true)).thenReturn(new Access(2, "DRAFT", false, false));
        String url = "/api/campaigns/9/tiers";
        mvc.perform(post(url).contentType(APPLICATION_JSON).content(TIER)).andExpect(status().isUnauthorized());
        for (int uid : List.of(4, 5)) {
            mvc.perform(post(url).with(member(uid)).contentType(APPLICATION_JSON).content(TIER))
                    .andExpect(status().isForbidden());
        }
        mvc.perform(post(url).with(member(3)).contentType(APPLICATION_JSON).content(TIER))
                .andExpect(status().isOk());
        verify(rewards).save(eq(9), isNull(), any());
    }

    @Test
    void invalidTierFailsBeforeDatabaseAccess() throws Exception {
        mvc.perform(post("/api/campaigns/9/tiers").with(member(2)).contentType(APPLICATION_JSON)
                .content(TIER.replace("10.50", "-1"))).andExpect(status().isBadRequest());
        verifyNoInteractions(rewards, campaigns);
    }

    @Test
    void adminReviewChecksRoleReasonAndCreatorNotification() throws Exception {
        String url = "/api/admin/campaigns/9/review";
        String approval = "{\"approve\":true}";
        when(campaigns.access(9, 1, true)).thenReturn(new Access(2, "PENDING_REVIEW", false, false));
        mvc.perform(post(url).with(member(2)).contentType(APPLICATION_JSON).content(approval))
                .andExpect(status().isForbidden());
        mvc.perform(post(url).with(admin()).contentType(APPLICATION_JSON).content("{\"approve\":false}"))
                .andExpect(status().isBadRequest());
        mvc.perform(post(url).with(admin()).contentType(APPLICATION_JSON).content(approval))
                .andExpect(status().isOk());
        verify(campaigns).review(eq(9), eq(1), any());
        verify(alerts).notify(eq(2), eq(9), eq(NotificationType.CAMPAIGN_APPROVED), anyString());
    }

    @Test
    void commentTagsNotifyOtherMembersJustOnce() throws Exception {
        when(campaigns.access(9, 4, false)).thenReturn(new Access(2, "LIVE", false, false));
        when(comments.add(eq(9), eq(4), any())).thenReturn(33);
        mvc.perform(post("/api/campaigns/9/comments").with(member(4)).contentType(APPLICATION_JSON)
                .content("""
                        {"content":"Question","tags":[4,5,5]}
                        """)).andExpect(status().isOk());
        verify(comments).tag(33, 5);
        verify(alerts).notify(eq(5), eq(9), eq(NotificationType.TAGGED_IN_COMMENT), anyString());
        verifyNoMoreInteractions(alerts);
    }

    @Test
    void followUsesSessionIdentityAndAllowsPublicProfile() throws Exception {
        when(follows.profile(2, 0)).thenReturn(new Profile("maker", "bio", 10L, false));
        mvc.perform(get("/api/creators/2")).andExpect(status().isOk())
                .andExpect(jsonPath("$.following").value(false));
        mvc.perform(put("/api/creators/2/follow").with(member(2))).andExpect(status().isBadRequest());
        mvc.perform(put("/api/creators/2/follow").with(member(4))).andExpect(status().isOk());
        verify(follows).follow(4, 2);
        mvc.perform(delete("/api/creators/2/follow").with(member(4))).andExpect(status().isOk());
        verify(follows).remove(4, 2);
    }
}
