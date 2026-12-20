package com.crowdfunding.backend.features.user.model;

import java.time.OffsetDateTime;

/** A row of the admin's user list. */
public record UserSummary(
        int userId,
        String fullName,
        String userName,
        String userEmail,
        boolean isAdmin,
        boolean isCreator,
        boolean isBacker,
        OffsetDateTime registrationDate,
        AccountStatus status) {
}
