package com.crowdfunding.backend.features.follow.dto;

import java.time.OffsetDateTime;

public final class FollowData {
    private FollowData() {}

    public record Creator(int creatorId, String userName, OffsetDateTime followedSince, String bio, long liveCampaigns, long followerCount) {}

    public record Profile(String userName, String bio, long followerCount, boolean following) {}
}
