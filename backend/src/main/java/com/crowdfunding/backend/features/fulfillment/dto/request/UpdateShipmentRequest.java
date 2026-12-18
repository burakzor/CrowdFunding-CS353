package com.crowdfunding.backend.features.fulfillment.dto.request;

import com.crowdfunding.backend.features.fulfillment.model.ShipmentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** carrier and trackingNo are only used when the package is shipped; both are optional. */
public record UpdateShipmentRequest(
        @NotNull ShipmentStatus status,
        @Size(max = 50) String carrier,
        @Size(max = 60) String trackingNo) {
}
