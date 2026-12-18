package com.crowdfunding.backend.features.user.model;

import java.time.OffsetDateTime;

/** A row of Users, as L1 reads it for login. Never returned to the client. */
public record User(
        int userId,
        String fullName,
        String userName,
        String userEmail,
        String passwordHash,
        String accountStatus,
        OffsetDateTime registrationDate,
        String phoneNumber) {
}
