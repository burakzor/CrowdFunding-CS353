package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

/** Totals of a campaign. The payout values are null until the campaign is funded. */
public record CampaignSummary(
        int campaignId,
        int creatorId,
        String title,
        String status,
        BigDecimal fundingGoal,
        BigDecimal currentAmount,
        int progressPct,
        int backerCount,
        BigDecimal averagePledge,
        int referredPledges,
        BigDecimal referredAmount,
        BigDecimal payoutGross,
        BigDecimal platformFee,
        BigDecimal payoutNet,
        OffsetDateTime payoutDate) {
}
