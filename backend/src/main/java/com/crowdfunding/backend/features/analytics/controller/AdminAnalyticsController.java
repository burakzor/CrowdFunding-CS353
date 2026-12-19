package com.crowdfunding.backend.features.analytics.controller;

import com.crowdfunding.backend.features.analytics.dto.response.CategoryStatsResponse;
import com.crowdfunding.backend.features.analytics.dto.response.CreatorRecordResponse;
import com.crowdfunding.backend.features.analytics.dto.response.PlatformOverviewResponse;
import com.crowdfunding.backend.features.analytics.dto.response.TopCreatorResponse;
import com.crowdfunding.backend.features.analytics.dto.response.TopReferrerResponse;
import com.crowdfunding.backend.features.analytics.service.AnalyticsService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** The admin reports. from and to are optional, inclusive dates like 2026-12-31. */
@RestController
@RequestMapping("/api/admin/analytics")
public class AdminAnalyticsController {

    private final AnalyticsService analyticsService;

    public AdminAnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public PlatformOverviewResponse getOverview() {
        return analyticsService.getOverview();
    }

    @GetMapping("/categories")
    public List<CategoryStatsResponse> getCategoryStats(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return analyticsService.getCategoryStats(from, to);
    }

    @GetMapping("/creators")
    public List<CreatorRecordResponse> getCreatorRecords() {
        return analyticsService.getCreatorRecords();
    }

    @GetMapping("/top-creators")
    public List<TopCreatorResponse> getTopCreators(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "10") int limit) {
        return analyticsService.getTopCreators(from, to, limit);
    }

    @GetMapping("/top-referrers")
    public List<TopReferrerResponse> getTopReferrers(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(defaultValue = "10") int limit) {
        return analyticsService.getTopReferrers(from, to, limit);
    }
}
