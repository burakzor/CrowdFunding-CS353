package com.crowdfunding.backend.features.fulfillment.model;

import java.time.LocalDate;
import java.time.OffsetDateTime;

/**
 * A shipment with the names shown next to it. estimatedDelivery is the latest
 * date of the tier's items in the region. late: delivered after that date, or
 * not delivered although it has passed.
 */
public record Shipment(
        int shipmentId,
        int campaignId,
        String campaignTitle,
        int creatorId,
        int backerId,
        String backerName,
        String tierTitle,
        String regionName,
        String carrier,
        String trackingNo,
        LocalDate shipDate,
        OffsetDateTime deliveredAt,
        ShipmentStatus status,
        String street,
        String city,
        String postalCode,
        String country,
        LocalDate estimatedDelivery,
        boolean late) {
}
