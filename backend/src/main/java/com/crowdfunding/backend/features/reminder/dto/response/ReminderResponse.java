package com.crowdfunding.backend.features.reminder.dto.response;

import java.time.OffsetDateTime;

public record ReminderResponse(
        int campaignId,
        String campaignTitle,
        OffsetDateTime deadline,
        String campaignStatus,
        int hoursBefore,
        boolean isSent) {
}
