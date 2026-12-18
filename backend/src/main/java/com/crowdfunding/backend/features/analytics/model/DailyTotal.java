package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailyTotal(LocalDate day, int pledgeCount, BigDecimal amount) {
}
