package com.crowdfunding.backend.features.notification.model;

import java.time.OffsetDateTime;

/** A row of N1: a notification with the title of its campaign. */
public record Notification(
        int notificationId,
        NotificationType type,
        String message,
        OffsetDateTime createdAt,
        boolean isRead,
        int campaignId,
        String campaignTitle) {
}
