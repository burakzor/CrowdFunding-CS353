package com.crowdfunding.backend.features.follow.dto.response;

public record CreatorProfileResponse(
        String userName,
        String fullName,
        String bio,
        long followerCount,
        boolean following) {}
