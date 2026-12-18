package com.crowdfunding.backend.features.analytics.model;

import java.math.BigDecimal;

/** Delivery history of a creator. lateRate and reliability are null without any shipment. */
public record CreatorRecord(
        int creatorId,
        String creatorName,
        int shipments,
        int lateShipments,
        BigDecimal lateRate,
        int confirmedReports,
        Integer reliability) {
}
