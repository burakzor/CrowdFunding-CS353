package com.crowdfunding.backend.features.notification.dto.response;

import java.time.OffsetDateTime;

public record NotificationResponse(
        int notificationId,
        String type,
        String message,
        OffsetDateTime createdAt,
        boolean isRead,
        int campaignId,
        String campaignTitle) {
}
