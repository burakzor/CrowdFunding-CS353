package com.crowdfunding.backend.features.fulfillment.model;

/** Must match chk_shipment_status in 07_fulfillment.sql. */
public enum ShipmentStatus {
    PREPARING,
    SHIPPED,
    DELIVERED,
    LOST,
    RETURNED;

    public boolean canBecome(ShipmentStatus next) {
        return switch (this) {
            case PREPARING -> next == SHIPPED;
            case SHIPPED -> next == DELIVERED || next == LOST || next == RETURNED;
            case DELIVERED, LOST, RETURNED -> false;
        };
    }
}
