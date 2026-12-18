package com.crowdfunding.backend.features.pledge.model;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

/** A row of P5. */
public record UnlockedGoal(int goalNo, String description, BigDecimal targetAmount, OffsetDateTime unlockedAt) {
}
