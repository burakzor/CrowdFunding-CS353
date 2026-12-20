package com.crowdfunding.backend.features.user.dto.response;

import java.time.OffsetDateTime;
import java.util.List;

/** roles: ADMIN alone, or CREATOR and BACKER for members. */
public record UserSummaryResponse(
        int userId,
        String fullName,
        String userName,
        String userEmail,
        List<String> roles,
        OffsetDateTime registrationDate,
        String status) {
}
