package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;

/** raised: collected before the platform fee. */
public record TopCreator(
        int creatorId,
        String creatorName,
        int fundedCampaigns,
        int backerCount,
        BigDecimal raised) {
}
