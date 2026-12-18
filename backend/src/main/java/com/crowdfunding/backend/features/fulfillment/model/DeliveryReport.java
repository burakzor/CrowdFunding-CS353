package com.crowdfunding.backend.features.fulfillment.model;

import java.time.LocalDate;
import java.time.OffsetDateTime;

/** A report with the shipment it is about. The shipment values are null when nothing was shipped yet. */
public record DeliveryReport(
        int reportId,
        int campaignId,
        String campaignTitle,
        String creatorName,
        int backerId,
        String backerName,
        String description,
        OffsetDateTime reportDate,
        ReportStatus status,
        String resolutionNote,
        OffsetDateTime handledDate,
        String shipmentStatus,
        String carrier,
        String trackingNo,
        OffsetDateTime deliveredAt,
        LocalDate estimatedDelivery,
        boolean late) {
}
