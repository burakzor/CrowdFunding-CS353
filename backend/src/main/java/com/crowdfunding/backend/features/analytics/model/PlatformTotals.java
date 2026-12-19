package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;

public record PlatformTotals(
        int endedCampaigns,
        int successfulCampaigns,
        BigDecimal successRate,
        int pledgeCount,
        BigDecimal averagePledge) {
}
