package com.crowdfunding.backend.features.pledge.model;

import java.math.BigDecimal;

/** The row of P3. */
public record CampaignTotals(BigDecimal currentAmount, int backerCount, int progressPct) {
}
