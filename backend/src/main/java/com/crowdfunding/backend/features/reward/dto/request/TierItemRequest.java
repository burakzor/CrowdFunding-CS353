package com.crowdfunding.backend.features.reward.dto.request;

import jakarta.validation.constraints.Positive;

public record TierItemRequest(
        @Positive int itemId,
        @Positive int quantity) {}
