package com.crowdfunding.backend.features.category.service;

import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.category.dto.request.CategoryRequest;
import com.crowdfunding.backend.features.category.dto.response.CategoryResponse;
import com.crowdfunding.backend.features.category.model.Category;
import com.crowdfunding.backend.features.category.model.CategoryTreeRow;
import com.crowdfunding.backend.features.category.repository.CategoryRepository;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Categories have two levels only: a top-level category and its subcategories. */
@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> getTree() {
        List<CategoryTreeRow> rows = categoryRepository.findTree();
        Map<Integer, List<CategoryResponse>> childrenByParent = new LinkedHashMap<>();
        for (CategoryTreeRow row : rows) {
            if (row.parentCategoryId() != null) {
                childrenByParent.computeIfAbsent(row.parentCategoryId(), id -> new ArrayList<>())
                        .add(new CategoryResponse(row.categoryId(), row.name(), row.parentCategoryId(), List.of()));
            }
        }
        return rows.stream()
                .filter(row -> row.parentCategoryId() == null)
                .map(row -> new CategoryResponse(row.categoryId(), row.name(), null,
                        List.copyOf(childrenByParent.getOrDefault(row.categoryId(), List.of()))))
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse getCategory(int categoryId) {
        Category category = categoryRepository.findById(categoryId).orElseThrow(CategoryService::notFound);
        return toResponse(category);
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.isNameTaken(name, null)) {
            throw nameTaken();
        }
        if (request.parentCategoryId() != null) {
            requireTopLevelParent(request.parentCategoryId());
        }
        int categoryId;
        try {
            categoryId = categoryRepository.insert(name, request.parentCategoryId());
        } catch (DuplicateKeyException ex) {
            throw nameTaken();
        }
        return getCategory(categoryId);
    }

    @Transactional
    public CategoryResponse update(int categoryId, CategoryRequest request) {
        categoryRepository.findByIdForUpdate(categoryId).orElseThrow(CategoryService::notFound);
        String name = request.name().trim();
        if (categoryRepository.isNameTaken(name, categoryId)) {
            throw nameTaken();
        }
        Integer parentId = request.parentCategoryId();
        if (parentId != null) {
            if (parentId == categoryId) {
                throw new BusinessRuleException("INVALID_PARENT", "A category cannot be its own parent");
            }
            if (categoryRepository.hasChildren(categoryId)) {
                throw new BusinessRuleException("INVALID_PARENT",
                        "A category with subcategories must stay at the top level");
            }
            requireTopLevelParent(parentId);
        }
        try {
            categoryRepository.update(categoryId, name, parentId);
        } catch (DuplicateKeyException ex) {
            throw nameTaken();
        }
        return getCategory(categoryId);
    }

    @Transactional
    public void delete(int categoryId) {
        categoryRepository.findByIdForUpdate(categoryId).orElseThrow(CategoryService::notFound);
        if (categoryRepository.hasChildren(categoryId)) {
            throw new ConflictException("CATEGORY_HAS_SUBCATEGORIES",
                    "Delete or move its subcategories first");
        }
        if (categoryRepository.isUsedByCampaigns(categoryId)) {
            throw new ConflictException("CATEGORY_IN_USE", "Campaigns use this category");
        }
        categoryRepository.delete(categoryId);
    }

    /** For the campaign feature. */
    @Transactional(readOnly = true)
    public void requireExists(int categoryId) {
        categoryRepository.findById(categoryId).orElseThrow(CategoryService::notFound);
    }

    private void requireTopLevelParent(int parentId) {
        Category parent = categoryRepository.findByIdForShare(parentId)
                .orElseThrow(() -> new NotFoundException("PARENT_NOT_FOUND", "Parent category not found"));
        if (parent.parentCategoryId() != null) {
            throw new BusinessRuleException("INVALID_PARENT", "A subcategory cannot have subcategories");
        }
    }

    private CategoryResponse toResponse(Category category) {
        List<CategoryResponse> children = categoryRepository.findChildren(category.categoryId()).stream()
                .map(child -> new CategoryResponse(child.categoryId(), child.name(),
                        child.parentCategoryId(), List.of()))
                .toList();
        return new CategoryResponse(category.categoryId(), category.name(), category.parentCategoryId(), children);
    }

    private static NotFoundException notFound() {
        return new NotFoundException("CATEGORY_NOT_FOUND", "Category not found");
    }

    private static ConflictException nameTaken() {
        return new ConflictException("CATEGORY_NAME_TAKEN", "A category with this name already exists");
    }
}
