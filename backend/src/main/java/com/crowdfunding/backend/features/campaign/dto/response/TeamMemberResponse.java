package com.crowdfunding.backend.features.campaign.dto.response;

import java.time.OffsetDateTime;

public record TeamMemberResponse(
        int userId,
        String fullName,
        String role,
        OffsetDateTime joinedDate) {}
