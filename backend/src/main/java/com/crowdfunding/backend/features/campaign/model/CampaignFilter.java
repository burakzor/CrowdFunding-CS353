package com.crowdfunding.backend.features.campaign.model;

public record CampaignFilter(
        String q,
        Integer categoryId,
        Integer minProgress,
        Integer maxProgress,
        Integer daysLeft,
        String sort,
        int page,
        int size) {}
