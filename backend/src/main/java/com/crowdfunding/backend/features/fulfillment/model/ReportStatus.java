package com.crowdfunding.backend.features.fulfillment.model;

/** Must match chk_report_status in 07_fulfillment.sql. RESOLVED: the admin agreed with the backer. */
public enum ReportStatus {
    OPEN,
    IN_REVIEW,
    RESOLVED,
    REJECTED;

    public boolean canBecome(ReportStatus next) {
        return switch (this) {
            case OPEN -> next != OPEN;
            case IN_REVIEW -> next.isFinal();
            case RESOLVED, REJECTED -> false;
        };
    }

    public boolean isFinal() {
        return this == RESOLVED || this == REJECTED;
    }
}
