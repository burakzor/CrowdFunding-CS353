package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;

public record TopReferrer(
        int referrerId,
        String referrerName,
        int referredPledges,
        BigDecimal referredAmount,
        BigDecimal earnedCredit) {
}
