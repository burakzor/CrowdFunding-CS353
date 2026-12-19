package com.crowdfunding.backend.features.reward.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public record ItemRequest(
        @NotBlank @Size(max = 100) String name,
        String description,
        @Positive @Digits(integer = 6, fraction = 2) BigDecimal weight,
        String link,
        @NotNull List<@NotNull @Valid ShippingRequest> shipping) {}
