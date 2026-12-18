package com.crowdfunding.backend.features.fulfillment.dto.response;

import java.time.LocalDate;
import java.time.OffsetDateTime;

public record DeliveryReportResponse(
        int reportId,
        int campaignId,
        String campaignTitle,
        String creatorName,
        int backerId,
        String backerName,
        String description,
        OffsetDateTime reportDate,
        String status,
        String resolutionNote,
        OffsetDateTime handledDate,
        String shipmentStatus,
        String carrier,
        String trackingNo,
        OffsetDateTime deliveredAt,
        LocalDate estimatedDelivery,
        boolean late) {
}
