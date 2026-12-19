package com.crowdfunding.backend.features.analytics.dto.response;

import java.math.BigDecimal;

/** raised: collected before the platform fee. */
public record TopCreatorResponse(
        int creatorId,
        String creatorName,
        int fundedCampaigns,
        int backerCount,
        BigDecimal raised) {
}
