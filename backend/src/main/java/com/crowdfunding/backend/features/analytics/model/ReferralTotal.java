package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;

/**
 * What a member's referrals brought to one campaign. pendingCredit is paid if
 * the campaign reaches its goal; both credits are 0 when it did not.
 */
public record ReferralTotal(
        int campaignId,
        String campaignTitle,
        String campaignStatus,
        int referredPledges,
        BigDecimal referredAmount,
        BigDecimal earnedCredit,
        BigDecimal pendingCredit) {
}
