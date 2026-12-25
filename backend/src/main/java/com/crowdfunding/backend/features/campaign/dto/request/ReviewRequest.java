package com.crowdfunding.backend.features.campaign.dto.request;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;
import tools.jackson.databind.JsonNode;

public record ReviewRequest(
        @NotNull Boolean approve,
        String reason) {

    // Do not allow Jackson to turn any nonzero number into an approval.
    @JsonCreator(mode = JsonCreator.Mode.PROPERTIES)
    public static ReviewRequest fromJson(@JsonProperty("approve") JsonNode approve,
                                         @JsonProperty("reason") String reason) {
        return new ReviewRequest(approve != null && approve.isBoolean() ? approve.asBoolean() : null, reason);
    }
}
