package com.crowdfunding.backend.features.fulfillment.dto.response;

import java.time.LocalDate;
import java.time.OffsetDateTime;

/** address is null until the backer has entered one. */
public record ShipmentResponse(
        int shipmentId,
        int campaignId,
        String campaignTitle,
        int backerId,
        String backerName,
        String tierTitle,
        String regionName,
        String carrier,
        String trackingNo,
        LocalDate shipDate,
        OffsetDateTime deliveredAt,
        String status,
        Address address,
        LocalDate estimatedDelivery,
        boolean late) {

    public record Address(String street, String city, String postalCode, String country) {
    }
}
