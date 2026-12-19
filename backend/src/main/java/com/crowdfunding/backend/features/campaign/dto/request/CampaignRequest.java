package com.crowdfunding.backend.features.campaign.dto.request;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record CampaignRequest(
        @NotBlank @Size(max = 120) String title,
        @NotBlank String description,
        @Positive int categoryId,
        @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal fundingGoal,
        @NotNull @Future OffsetDateTime deadline) {}
