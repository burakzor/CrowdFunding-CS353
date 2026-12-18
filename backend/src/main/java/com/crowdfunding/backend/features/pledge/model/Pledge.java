package com.crowdfunding.backend.features.pledge.model;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

/** A pledge with the names shown next to it. referrerName is null without a referral. */
public record Pledge(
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
