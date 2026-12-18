package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;

public record TierTotal(int tierNo, String title, int backerCount, BigDecimal amount) {
}
