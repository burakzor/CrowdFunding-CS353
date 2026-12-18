package com.crowdfunding.backend.features.reminder.model;

/** A row of J1. hoursLeft is the time left until the deadline, rounded. */
public record DueReminder(int backerId, int campaignId, String campaignTitle, int hoursLeft) {
}
