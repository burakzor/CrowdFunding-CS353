package com.crowdfunding.backend.features.reminder.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/** Campaigns last at most 60 days, so at most 1440 hours. */
public record ReminderRequest(@NotNull @Min(1) @Max(1440) Integer hoursBefore) {
}
