package com.crowdfunding.backend.features.analytics.controller;

import com.crowdfunding.backend.features.analytics.dto.response.CreatorRecordResponse;
import com.crowdfunding.backend.features.analytics.service.AnalyticsService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/analytics")
public class AdminAnalyticsController {

    private final AnalyticsService analyticsService;

    public AdminAnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/creators")
    public List<CreatorRecordResponse> getCreatorRecords() {
        return analyticsService.getCreatorRecords();
    }
}
