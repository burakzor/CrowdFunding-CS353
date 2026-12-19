package com.crowdfunding.backend.features.campaign.dto.response;

public record InvitationResponse(
        int campaignId,
        String title,
        int memberId,
        String role,
        String status) {}
