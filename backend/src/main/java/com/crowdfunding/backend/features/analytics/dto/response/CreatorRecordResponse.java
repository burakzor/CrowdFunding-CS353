package com.crowdfunding.backend.features.analytics.dto.response;

import java.math.BigDecimal;

public record CreatorRecordResponse(
        int creatorId,
        String creatorName,
        int shipments,
        int lateShipments,
        BigDecimal lateRate,
        int confirmedReports,
        Integer reliability) {
}
