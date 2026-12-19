package com.crowdfunding.backend.features.reward.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record TierResponse(
        int tierNo,
        String title,
        String description,
        BigDecimal minAmount,
        Integer quantityLimit,
        Integer remainingQuantity,
        List<TierItemResponse> items,
        long backerCount,
        boolean shipsToRegion,
        BigDecimal shippingCost,
        LocalDate estimatedDelivery) {}
