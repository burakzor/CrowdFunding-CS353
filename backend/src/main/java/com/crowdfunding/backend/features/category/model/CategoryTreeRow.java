package com.crowdfunding.backend.features.category.model;

/** A row of B1: depth 0 is a top-level category, depth 1 a subcategory. */
public record CategoryTreeRow(int categoryId, String name, Integer parentCategoryId, int depth) {
}
