package com.crowdfunding.backend.features.pledge.dto.response;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

/** downloads is empty until the pledge is collected. */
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
        String referrerName,
        List<Download> downloads) {

    public record Download(String name, String link) {
    }
}
