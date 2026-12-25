package com.crowdfunding.backend.features.campaign.dto.response;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record CampaignResponse(
        int campaignId,
        int creatorId,
        int categoryId,
        String title,
        String description,
        BigDecimal fundingGoal,
        String status,
        OffsetDateTime deadline,
        OffsetDateTime suspendedAt,
        BigDecimal currentAmount,
        long backerCount,
        int progressPct,
        Integer daysLeft,
        String category,
        String parentCategory,
        String creatorName,
        String bio,
        long campaignCount,
        String rejectionReason) {}
