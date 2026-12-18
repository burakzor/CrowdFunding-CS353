package com.crowdfunding.backend.features.user.dto.request;

import jakarta.validation.constraints.Size;

/** All four parts, or none to clear the address. */
public record UpdateAddressRequest(
        @Size(max = 255) String street,
        @Size(max = 100) String city,
        @Size(max = 20) String postalCode,
        @Size(max = 100) String country) {
}
