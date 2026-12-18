package com.crowdfunding.backend.features.reminder.model;

import java.time.OffsetDateTime;

/** A row of RM3/RM4: a reminder with its campaign. */
public record Reminder(
        int campaignId,
        String campaignTitle,
        OffsetDateTime deadline,
        String campaignStatus,
        int hoursBefore,
        boolean isSent) {
}
