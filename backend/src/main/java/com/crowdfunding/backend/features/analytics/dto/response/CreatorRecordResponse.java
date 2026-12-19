package com.crowdfunding.backend.features.analytics.dto.response;

import java.math.BigDecimal;

/**
 * Track record of a creator. deliveries: physical rewards that arrived, were
 * lost or returned, or should have arrived by now. A rate is null when there is
 * nothing to measure, and so is reliability before the first campaign ends.
 */
public record CreatorRecordResponse(
        int creatorId,
        String creatorName,
        int endedCampaigns,
        int successfulCampaigns,
        BigDecimal successRate,
        int deliveries,
        int lateDeliveries,
        BigDecimal lateRate,
        int confirmedReports,
        Integer reliability) {
}
