package com.crowdfunding.backend.features.campaign.dto.response;

public record EligibilityResponse(
        boolean campaignIsLive,
        boolean notOwnerOrTeam) {}
