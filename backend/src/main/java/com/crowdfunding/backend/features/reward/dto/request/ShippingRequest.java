package com.crowdfunding.backend.features.reward.dto.request;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import java.math.BigDecimal;
import java.time.LocalDate;

public record ShippingRequest(
        @Positive int regionId,
        @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal cost,
        @NotNull @FutureOrPresent LocalDate estimatedDeliveryDate) {}
