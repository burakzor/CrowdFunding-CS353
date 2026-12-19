package com.crowdfunding.backend.features.pledge.dto.response;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

/** The pledge and the values it changed (P3-P5). remainingQuantity is null for an unlimited tier. */
public record PledgeConfirmationResponse(
        PledgeResponse pledge,
        BigDecimal currentAmount,
        int backerCount,
        int progressPct,
        Integer remainingQuantity,
        List<StretchGoal> unlockedStretchGoals) {

    public record StretchGoal(int goalNo, String description, BigDecimal targetAmount, OffsetDateTime unlockedAt) {
    }
}
