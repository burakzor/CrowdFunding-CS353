package com.crowdfunding.backend.features.analytics.dto.response;

import java.math.BigDecimal;

/** A rate or average is null without data. */
public record PlatformOverviewResponse(
        int endedCampaigns,
        int successfulCampaigns,
        BigDecimal successRate,
        int pledgeCount,
        BigDecimal averagePledge,
        int deliveries,
        int lateDeliveries,
        BigDecimal lateRate) {
}
