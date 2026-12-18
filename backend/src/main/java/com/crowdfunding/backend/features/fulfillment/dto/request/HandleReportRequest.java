package com.crowdfunding.backend.features.fulfillment.dto.request;

import com.crowdfunding.backend.features.fulfillment.model.ReportStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** The note is optional and is shown to the backer. */
public record HandleReportRequest(@NotNull ReportStatus status, @Size(max = 2000) String resolutionNote) {
}
