package com.crowdfunding.backend.features.analytics.controller;

import com.crowdfunding.backend.features.analytics.dto.response.CampaignAnalyticsResponse;
import com.crowdfunding.backend.features.analytics.dto.response.CreatorRecordResponse;
import com.crowdfunding.backend.features.analytics.dto.response.ReferralAnalyticsResponse;
import com.crowdfunding.backend.features.analytics.service.AnalyticsService;
import com.crowdfunding.backend.security.AuthUser;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/campaigns/{campaignId}")
    public CampaignAnalyticsResponse getCampaignAnalytics(@AuthenticationPrincipal AuthUser user,
                                                          @PathVariable int campaignId) {
        return analyticsService.getCampaignAnalytics(user.userId(), campaignId);
    }

    @GetMapping("/referrals")
    public ReferralAnalyticsResponse getReferralAnalytics(@AuthenticationPrincipal AuthUser user) {
        return analyticsService.getReferralAnalytics(user.userId());
    }

    @GetMapping("/creators/{creatorId}")
    public CreatorRecordResponse getCreatorRecord(@PathVariable int creatorId) {
        return analyticsService.getCreatorRecord(creatorId);
    }
}
