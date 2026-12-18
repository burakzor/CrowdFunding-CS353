package com.crowdfunding.backend.features.user.model;

/** Result of R1. */
public record RegistrationCheck(boolean userNameTaken, boolean emailTaken) {
}
