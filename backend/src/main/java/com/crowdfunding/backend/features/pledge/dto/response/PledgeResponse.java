package com.crowdfunding.backend.features.pledge.dto.response;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record PledgeResponse(
        int campaignId,
        String campaignTitle,
        String campaignStatus,
        OffsetDateTime deadline,
        int tierNo,
        String tierTitle,
        int regionId,
        String regionName,
        BigDecimal amount,
        OffsetDateTime pledgeDate,
        String status,
        String referrerName) {
}
