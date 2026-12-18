package com.crowdfunding.backend.features.notification.model;

/** Must match chk_notification_type in 12_notification.sql. */
public enum NotificationType {
    NEW_CAMPAIGN,
    DEADLINE_REMINDER,
    ADDED_TO_TEAM,
    TAGGED_IN_COMMENT,
    CAMPAIGN_APPROVED,
    CAMPAIGN_REJECTED,
    CAMPAIGN_FUNDED,
    CAMPAIGN_FAILED,
    CAMPAIGN_SUSPENDED,
    REPORT_RESOLVED
}
