package com.crowdfunding.backend.features.category.controller;

import com.crowdfunding.backend.features.category.dto.response.CategoryResponse;
import com.crowdfunding.backend.features.category.service.CategoryService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/categories")
public class CategoryController {

    private final CategoryService categoryService;

    public CategoryController(CategoryService categoryService) {
        this.categoryService = categoryService;
    }

    @GetMapping
    public List<CategoryResponse> getTree() {
        return categoryService.getTree();
    }

    @GetMapping("/{categoryId}")
    public CategoryResponse getCategory(@PathVariable int categoryId) {
        return categoryService.getCategory(categoryId);
    }
}
