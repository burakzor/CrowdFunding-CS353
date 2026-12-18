package com.crowdfunding.backend.features.user.dto.response;

import java.time.OffsetDateTime;

/** The logged-in user. address is null when not set; bio is null for non-creators. */
public record MeResponse(
        int userId,
        String fullName,
        String userName,
        String email,
        String phoneNumber,
        OffsetDateTime registrationDate,
        String accountType,
        boolean isCreator,
        boolean isBacker,
        String bio,
        Address address) {

    public record Address(String street, String city, String postalCode, String country) {
    }
}
