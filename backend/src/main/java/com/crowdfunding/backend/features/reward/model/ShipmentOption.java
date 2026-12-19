package com.crowdfunding.backend.features.reward.model;

import com.crowdfunding.backend.features.reward.dto.response.ShippingResponse;

public record ShipmentOption(int itemId, ShippingResponse shipping) {}
