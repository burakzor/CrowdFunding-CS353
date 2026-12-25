package com.crowdfunding.backend.features.user.dto.request;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.crowdfunding.backend.features.user.model.AccountStatus;
import jakarta.validation.constraints.NotNull;
import tools.jackson.databind.JsonNode;

public record UpdateStatusRequest(@NotNull AccountStatus status) {
    // Accept the API names only, never the Java enum ordinals.
    @JsonCreator(mode = JsonCreator.Mode.PROPERTIES)
    public static UpdateStatusRequest fromJson(@JsonProperty("status") JsonNode status) {
        return new UpdateStatusRequest(status != null && status.isString()
                ? AccountStatus.valueOf(status.asString()) : null);
    }
}
