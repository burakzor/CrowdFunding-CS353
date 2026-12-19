package com.crowdfunding.backend.features.campaign.dto.response;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record StretchGoalResponse(
        int goalNo,
        String description,
        BigDecimal targetAmount,
        OffsetDateTime unlockedAt,
        String state,
        BigDecimal amountToGo) {}
