package com.crowdfunding.backend.features.wallet.dto.response;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record WalletHoldResponse(
        int campaignId,
        String campaignTitle,
        OffsetDateTime deadline,
        int daysLeft,
        BigDecimal amount,
        OffsetDateTime pledgeDate) {
}
