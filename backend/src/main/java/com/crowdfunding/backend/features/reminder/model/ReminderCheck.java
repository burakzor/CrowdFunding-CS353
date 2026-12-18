package com.crowdfunding.backend.features.reminder.model;

/**
 * Whether a reminder can be set on a campaign. timeAhead: the reminder moment
 * (deadline - hoursBefore) is still in the future. hoursLeft: whole hours until
 * the deadline (null when the campaign has no deadline).
 */
public record ReminderCheck(boolean isLive, boolean timeAhead, Integer hoursLeft) {
}
