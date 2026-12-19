package com.crowdfunding.backend.features.wallet.dto.request;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

/** The digits match NUMERIC(12,2), so the database never rounds a deposit. */
public record DepositRequest(@NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal amount) {
}
