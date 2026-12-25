package com.crowdfunding.backend.features.user.dto.request;

import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * login is a user name or an email. accountType is the tab chosen on the
 * login page (MEMBER or ADMIN); it must match the account.
 */
public record LoginRequest(
        @NotBlank String login,
        @NotBlank String password,
        @NotNull AuthUser.Role accountType,
        Boolean rememberMe) {
}
