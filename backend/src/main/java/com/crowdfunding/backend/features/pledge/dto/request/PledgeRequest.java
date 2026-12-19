package com.crowdfunding.backend.features.pledge.dto.request;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

/** referrerId comes from the referral link; an invalid one is ignored. */
public record PledgeRequest(
        @NotNull Integer campaignId,
        @NotNull Integer tierNo,
        @NotNull Integer regionId,
        @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal amount,
        Integer referrerId) {
}
