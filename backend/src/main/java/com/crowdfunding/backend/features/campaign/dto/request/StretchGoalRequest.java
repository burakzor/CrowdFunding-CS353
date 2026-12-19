package com.crowdfunding.backend.features.campaign.dto.request;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record StretchGoalRequest(
        @NotBlank String description,
        @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal targetAmount) {}
