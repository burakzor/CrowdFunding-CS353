package com.crowdfunding.backend.features.pledge.model;

import java.math.BigDecimal;

/** A row of S1: a region the whole tier ships to. */
public record ShippingOption(int regionId, String regionName, BigDecimal shippingCost) {
}
