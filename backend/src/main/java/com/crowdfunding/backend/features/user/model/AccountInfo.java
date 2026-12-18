package com.crowdfunding.backend.features.user.model;

/** Result of L2: which interface the user gets. accountType is ADMIN or MEMBER. */
public record AccountInfo(int userId, String accountType, boolean isCreator, boolean isBacker) {
}
