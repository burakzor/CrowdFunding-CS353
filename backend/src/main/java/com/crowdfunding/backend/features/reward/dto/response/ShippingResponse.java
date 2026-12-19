package com.crowdfunding.backend.features.reward.dto.response;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ShippingResponse(int regionId, BigDecimal cost, LocalDate estimatedDeliveryDate) {}
