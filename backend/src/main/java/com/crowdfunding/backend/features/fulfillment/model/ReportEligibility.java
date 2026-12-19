package com.crowdfunding.backend.features.fulfillment.model;

/** Whether a pledge can be reported. overdue: it should have arrived by now, or it was lost or returned. */
public record ReportEligibility(boolean collected, boolean hasPhysicalItem, boolean delivered, boolean overdue) {
}
