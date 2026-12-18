package com.crowdfunding.backend.features.category.dto.response;

import java.util.List;

/** children is empty for a subcategory. */
public record CategoryResponse(
        int categoryId,
        String name,
        Integer parentCategoryId,
        List<CategoryResponse> children) {
}
