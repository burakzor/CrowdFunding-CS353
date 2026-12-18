package com.crowdfunding.backend.features.user.model;

import java.time.OffsetDateTime;

/** A user with their subtype rows (Admin/Member, Creator, Backer). Nullable columns stay null. */
public record Profile(
        int userId,
        String fullName,
        String userName,
        String userEmail,
        String phoneNumber,
        OffsetDateTime registrationDate,
        String accountType,
        boolean isCreator,
        boolean isBacker,
        String bio,
        String street,
        String city,
        String postalCode,
        String country) {
}
