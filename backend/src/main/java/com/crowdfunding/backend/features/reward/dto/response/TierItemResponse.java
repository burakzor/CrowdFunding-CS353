package com.crowdfunding.backend.features.reward.dto.response;

public record TierItemResponse(
        int itemId,
        int quantity,
        String name,
        String description,
        String itemType) {}
