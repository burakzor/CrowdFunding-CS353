package com.crowdfunding.backend.features.fulfillment.dto.request;

import jakarta.validation.constraints.NotNull;

public record CreateShipmentsRequest(@NotNull Integer campaignId) {
}
