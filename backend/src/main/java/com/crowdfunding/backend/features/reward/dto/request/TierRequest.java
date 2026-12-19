package com.crowdfunding.backend.features.reward.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public record TierRequest(
        @NotBlank @Size(max = 100) String title,
        String description,
        @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal minAmount,
        @Positive Integer quantityLimit,
        @NotEmpty List<@NotNull @Valid TierItemRequest> items) {}
