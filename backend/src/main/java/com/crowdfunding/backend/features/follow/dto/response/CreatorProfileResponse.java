package com.crowdfunding.backend.features.follow.dto.response;

public record CreatorProfileResponse(
        String userName,
        String bio,
        long followerCount,
        boolean following) {}
