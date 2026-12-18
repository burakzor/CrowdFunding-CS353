package com.crowdfunding.backend.features.analytics.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record ReferralAnalyticsResponse(
        int referredPledges,
        BigDecimal earnedCredit,
        BigDecimal pendingCredit,
        List<Campaign> campaigns) {

    public record Campaign(
            int campaignId,
            String campaignTitle,
            String campaignStatus,
            int referredPledges,
            BigDecimal referredAmount,
            BigDecimal earnedCredit,
            BigDecimal pendingCredit) {
    }
}
