package com.crowdfunding.backend.features.pledge.dto.response;

import java.math.BigDecimal;

public record ShippingOptionResponse(int regionId, String regionName, BigDecimal shippingCost) {
}
