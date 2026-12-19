package com.crowdfunding.backend.features.fulfillment.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateReportRequest(@NotNull Integer campaignId, @NotBlank @Size(max = 2000) String description) {
}
