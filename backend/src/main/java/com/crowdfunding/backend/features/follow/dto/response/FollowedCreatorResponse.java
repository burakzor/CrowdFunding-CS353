package com.crowdfunding.backend.features.follow.dto.response;

import java.time.OffsetDateTime;

public record FollowedCreatorResponse(
        int creatorId,
        String userName,
        String fullName,
        OffsetDateTime followedSince,
        String bio,
        long liveCampaigns,
        long followerCount) {}
