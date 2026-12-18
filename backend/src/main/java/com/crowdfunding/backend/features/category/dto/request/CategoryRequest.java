package com.crowdfunding.backend.features.category.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** Used to create and to update. parentCategoryId null = top level. */
public record CategoryRequest(
        @NotBlank @Size(max = 50) String name,
        Integer parentCategoryId) {
}
