package com.crowdfunding.backend.features.wallet.model;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

/** A row of W3: money held for a pledge until its campaign ends. */
public record WalletHold(
        int campaignId,
        String campaignTitle,
        OffsetDateTime deadline,
        int daysLeft,
        BigDecimal amount,
        OffsetDateTime pledgeDate) {
}
