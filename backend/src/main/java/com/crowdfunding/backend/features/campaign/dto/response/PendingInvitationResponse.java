package com.crowdfunding.backend.features.campaign.dto.response;

import java.time.OffsetDateTime;

/** An unanswered invitation, as the campaign owner sees it. */
public record PendingInvitationResponse(
        int memberId,
        String userName,
        String fullName,
        String role,
        OffsetDateTime invitedAt) {}
