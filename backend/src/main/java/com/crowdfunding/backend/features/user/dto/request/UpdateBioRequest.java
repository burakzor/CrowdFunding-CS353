package com.crowdfunding.backend.features.user.dto.request;

import jakarta.validation.constraints.Size;

public record UpdateBioRequest(@Size(max = 2000) String bio) {
}
