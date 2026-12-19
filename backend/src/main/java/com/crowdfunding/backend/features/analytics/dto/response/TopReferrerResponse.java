package com.crowdfunding.backend.features.analytics.dto.response;

import java.math.BigDecimal;

public record TopReferrerResponse(
        int referrerId,
        String referrerName,
        int referredPledges,
        BigDecimal referredAmount,
        BigDecimal earnedCredit) {
}
