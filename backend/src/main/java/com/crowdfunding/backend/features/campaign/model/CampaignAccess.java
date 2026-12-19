package com.crowdfunding.backend.features.campaign.model;

public record CampaignAccess(
        int owner,
        String status,
        boolean manager,
        boolean team) {}
