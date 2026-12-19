package com.crowdfunding.backend.features.reward.dto.response;

import java.math.BigDecimal;

public record DestinationResponse(
        int regionId,
        String name,
        BigDecimal shippingCost) {}
