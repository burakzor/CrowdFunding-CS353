package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;

/** Subcategories are included in their parent. A rate or average is null without data. */
public record CategoryStats(
        int categoryId,
        String categoryName,
        String parentName,
        int endedCampaigns,
        int successfulCampaigns,
        BigDecimal successRate,
        int pledgeCount,
        BigDecimal averagePledge) {
}
