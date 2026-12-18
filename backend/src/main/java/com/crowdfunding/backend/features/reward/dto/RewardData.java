package com.crowdfunding.backend.features.reward.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public final class RewardData {
    private RewardData() {}

    public record TierRequest(@NotBlank @Size(max = 100) String title, String description,
            @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal minAmount,
            @Positive Integer quantityLimit, @NotNull List<@NotNull @Valid Inclusion> items) {}
    public record Inclusion(@Positive int itemId, @Positive int quantity) {}
    public record Shipping(@Positive int regionId,
            @NotNull @PositiveOrZero @Digits(integer = 10, fraction = 2) BigDecimal cost,
            @NotNull @FutureOrPresent LocalDate estimatedDeliveryDate) {}
    public record ItemRequest(@NotBlank @Size(max = 100) String name, String description,
            @Positive @Digits(integer = 6, fraction = 2) BigDecimal weight, String link,
            @NotNull List<@NotNull @Valid Shipping> shipping) {}
    public record Tier(int tierNo, String title, String description, BigDecimal minAmount,
            Integer quantityLimit, Integer remainingQuantity, List<Line> items, long backerCount, boolean shipsToRegion, BigDecimal shippingCost, LocalDate estimatedDelivery) {}
    public record Item(int itemId, String name, String description, BigDecimal weight, List<Shipping> shipping) {}
    public record Region(int regionId, String name) {}

    public record Line(int itemId, int quantity, String name, String description, String itemType) {}
    public record Destination(int regionId, String name, BigDecimal shippingCost) {}
}
