package com.crowdfunding.backend.features.reward.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record ItemResponse(
        int itemId,
        String name,
        String description,
        BigDecimal weight,
        String link,
        List<ShippingResponse> shipping) {}
