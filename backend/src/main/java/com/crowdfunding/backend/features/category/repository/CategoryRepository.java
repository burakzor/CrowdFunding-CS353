package com.crowdfunding.backend.features.category.repository;

import com.crowdfunding.backend.features.category.model.Category;
import com.crowdfunding.backend.features.category.model.CategoryTreeRow;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CategoryRepository {

    private static final RowMapper<Category> CATEGORY_MAPPER = (rs, rowNum) -> new Category(
            rs.getInt("category_id"),
            rs.getString("name"),
            rs.getObject("parent_category_id", Integer.class));

    private static final RowMapper<CategoryTreeRow> TREE_ROW_MAPPER = (rs, rowNum) -> new CategoryTreeRow(
            rs.getInt("category_id"),
            rs.getString("name"),
            rs.getObject("parent_category_id", Integer.class),
            rs.getInt("depth"));

    private final NamedParameterJdbcTemplate jdbc;

    public CategoryRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // B1. Each top-level category followed by its subcategories.
    public List<CategoryTreeRow> findTree() {
        String sql = """
                WITH RECURSIVE tree AS (
                    SELECT category_id, name, parent_category_id, 0 AS depth,
                           ARRAY[name]::VARCHAR[] AS path
                    FROM Category
                    WHERE parent_category_id IS NULL
                    UNION ALL
                    SELECT ch.category_id, ch.name, ch.parent_category_id, t.depth + 1,
                           t.path || ch.name
                    FROM Category ch
                    INNER JOIN tree t ON ch.parent_category_id = t.category_id
                )
                SELECT category_id, name, parent_category_id, depth
                FROM tree
                ORDER BY path
                """;
        return jdbc.query(sql, TREE_ROW_MAPPER);
    }

    public Optional<Category> findById(int categoryId) {
        String sql = """
                SELECT category_id, name, parent_category_id
                FROM Category
                WHERE category_id = :categoryId
                """;
        return jdbc.query(sql, Map.of("categoryId", categoryId), CATEGORY_MAPPER).stream().findFirst();
    }

    // Locks the row until the transaction ends, so it cannot move or be deleted meanwhile.
    public Optional<Category> findByIdForUpdate(int categoryId) {
        String sql = """
                SELECT category_id, name, parent_category_id
                FROM Category
                WHERE category_id = :categoryId
                FOR UPDATE
                """;
        return jdbc.query(sql, Map.of("categoryId", categoryId), CATEGORY_MAPPER).stream().findFirst();
    }

    // Locks the parent so another admin cannot move it under a category meanwhile.
    public Optional<Category> findByIdForShare(int categoryId) {
        String sql = """
                SELECT category_id, name, parent_category_id
                FROM Category
                WHERE category_id = :categoryId
                FOR SHARE
                """;
        return jdbc.query(sql, Map.of("categoryId", categoryId), CATEGORY_MAPPER).stream().findFirst();
    }

    public List<Category> findChildren(int parentCategoryId) {
        String sql = """
                SELECT category_id, name, parent_category_id
                FROM Category
                WHERE parent_category_id = :parentCategoryId
                ORDER BY name
                """;
        return jdbc.query(sql, Map.of("parentCategoryId", parentCategoryId), CATEGORY_MAPPER);
    }

    // excludeId: the category being renamed (null when creating).
    public boolean isNameTaken(String name, Integer excludeId) {
        String sql = """
                SELECT EXISTS (SELECT 1
                               FROM Category
                               WHERE lower(name) = lower(:name)
                                 AND (:excludeId::INT IS NULL OR category_id <> :excludeId))
                """;
        Map<String, Object> params = new HashMap<>();
        params.put("name", name);
        params.put("excludeId", excludeId);
        return Boolean.TRUE.equals(jdbc.queryForObject(sql, params, Boolean.class));
    }

    public boolean hasChildren(int categoryId) {
        String sql = """
                SELECT EXISTS (SELECT 1 FROM Category WHERE parent_category_id = :categoryId)
                """;
        return Boolean.TRUE.equals(jdbc.queryForObject(sql, Map.of("categoryId", categoryId), Boolean.class));
    }

    public boolean isUsedByCampaigns(int categoryId) {
        String sql = """
                SELECT EXISTS (SELECT 1 FROM Campaign WHERE category_id = :categoryId)
                """;
        return Boolean.TRUE.equals(jdbc.queryForObject(sql, Map.of("categoryId", categoryId), Boolean.class));
    }

    public int insert(String name, Integer parentCategoryId) {
        String sql = """
                INSERT INTO Category (name, parent_category_id)
                VALUES (:name, :parentCategoryId)
                RETURNING category_id
                """;
        Map<String, Object> params = new HashMap<>();
        params.put("name", name);
        params.put("parentCategoryId", parentCategoryId);
        return jdbc.queryForObject(sql, params, Integer.class);
    }

    public void update(int categoryId, String name, Integer parentCategoryId) {
        String sql = """
                UPDATE Category
                SET name = :name, parent_category_id = :parentCategoryId
                WHERE category_id = :categoryId
                """;
        Map<String, Object> params = new HashMap<>();
        params.put("categoryId", categoryId);
        params.put("name", name);
        params.put("parentCategoryId", parentCategoryId);
        jdbc.update(sql, params);
    }

    public void delete(int categoryId) {
        String sql = """
                DELETE FROM Category
                WHERE category_id = :categoryId
                """;
        jdbc.update(sql, Map.of("categoryId", categoryId));
    }
}
