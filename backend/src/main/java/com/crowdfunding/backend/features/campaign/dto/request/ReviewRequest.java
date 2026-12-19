package com.crowdfunding.backend.features.campaign.dto.request;

import jakarta.validation.constraints.NotNull;

public record ReviewRequest(
        @NotNull Boolean approve,
        String reason) {}
