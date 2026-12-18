package com.crowdfunding.backend.features.category.model;

/** parentCategoryId is null for a top-level category. */
public record Category(int categoryId, String name, Integer parentCategoryId) {
}
