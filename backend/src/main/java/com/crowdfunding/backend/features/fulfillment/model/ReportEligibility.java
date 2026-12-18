package com.crowdfunding.backend.features.fulfillment.model;

/** Whether a pledge can be reported. */
public record ReportEligibility(boolean collected, boolean hasPhysicalItem) {
}
