package com.crowdfunding.backend.features.user.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Size(max = 150)
        String fullName,

        @NotBlank @Size(min = 3, max = 100)
        @Pattern(regexp = "^[A-Za-z0-9._-]+$",
                message = "may contain only letters, digits, '.', '_' and '-'")
        String userName,

        @NotBlank @Email @Size(max = 255)
        String email,

        // BCrypt reads at most 72 bytes; the service also checks the byte length.
        @NotBlank @Size(min = 8, max = 72)
        String password,

        @Size(max = 30)
        String phoneNumber) {
}
