package com.crowdfunding.backend.features.analytics.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

/** payout is null until the campaign is funded. */
public record CampaignAnalyticsResponse(
        int campaignId,
        String title,
        String status,
        BigDecimal fundingGoal,
        BigDecimal currentAmount,
        int progressPct,
        int backerCount,
        BigDecimal averagePledge,
        int referredPledges,
        BigDecimal referredAmount,
        Payout payout,
        List<Tier> tiers,
        List<Day> days) {

    public record Payout(BigDecimal gross, BigDecimal platformFee, BigDecimal net, OffsetDateTime paidAt) {
    }

    public record Tier(int tierNo, String title, int backerCount, BigDecimal amount) {
    }

    public record Day(LocalDate day, int pledgeCount, BigDecimal amount) {
    }
}
