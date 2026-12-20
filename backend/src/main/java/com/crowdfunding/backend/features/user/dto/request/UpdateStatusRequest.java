package com.crowdfunding.backend.features.user.dto.request;

import com.crowdfunding.backend.features.user.model.AccountStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(@NotNull AccountStatus status) {
}
