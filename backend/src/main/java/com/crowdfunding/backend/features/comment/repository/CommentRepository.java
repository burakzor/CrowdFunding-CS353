package com.crowdfunding.backend.features.comment.repository;

import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.comment.dto.request.CommentRequest;
import com.crowdfunding.backend.features.comment.dto.response.CommentResponse;
import java.sql.Types;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CommentRepository {
    private static final RowMapper<CommentResponse> COMMENT_MAPPER = (rs, rowNum) -> new CommentResponse(
            rs.getInt("comment_id"), rs.getInt("user_id"), rs.getString("user_name"),
            rs.getObject("parent_comment_id", Integer.class), rs.getString("content"),
            rs.getObject("posted_at", OffsetDateTime.class), Arrays.asList((Integer[]) rs.getArray("tags").getArray()));

    private final NamedParameterJdbcTemplate jdbc;

    public CommentRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public List<CommentResponse> list(int campaignId) {
        return jdbc.query("""
                SELECT c.comment_id, c.user_id, u.user_name, c.parent_comment_id, c.content, c.posted_at,
                       ARRAY(SELECT t.member_id FROM Tags t
                             WHERE t.comment_id = c.comment_id ORDER BY t.member_id) AS tags
                FROM Comment c
                JOIN Users u ON u.user_id = c.user_id
                WHERE c.campaign_id = :campaignId
                ORDER BY c.posted_at, c.comment_id
                """, Map.of("campaignId", campaignId), COMMENT_MAPPER);
    }

    // Match the team list (C4), including the owner. Pending invitations confer no role.
    public boolean areTeamMembers(int campaignId, Set<Integer> memberIds) {
        return jdbc.queryForList("""
                WITH members AS (
                    SELECT member_id
                    FROM TeamMember
                    WHERE campaign_id = :campaignId AND member_id IN (:members)
                    FOR KEY SHARE
                )
                SELECT member_id FROM members
                UNION
                SELECT creator_id FROM Campaign
                WHERE campaign_id = :campaignId AND creator_id IN (:members)
                """, Map.of("campaignId", campaignId, "members", memberIds), Integer.class).size() == memberIds.size();
    }

    // K4. The composite foreign key also enforces this for concurrent writes.
    public boolean hasParent(int campaignId, int parentId) {
        return !jdbc.queryForList("""
                SELECT comment_id FROM Comment
                WHERE comment_id = :parentId AND campaign_id = :campaignId
                  AND parent_comment_id IS NULL
                FOR KEY SHARE
                """, Map.of("campaignId", campaignId, "parentId", parentId), Integer.class).isEmpty();
    }

    public int add(int campaignId, int userId, CommentRequest request) {
        var params = new MapSqlParameterSource()
                .addValue("campaignId", campaignId)
                .addValue("userId", userId)
                .addValue("content", request.content())
                .addValue("parentId", request.parentCommentId(), Types.INTEGER);
        return jdbc.queryForObject("""
                INSERT INTO Comment (campaign_id, user_id, content, parent_comment_id)
                VALUES (:campaignId, :userId, :content, :parentId)
                RETURNING comment_id
                """, params, Integer.class);
    }

    public void tag(int commentId, int memberId) {
        jdbc.update("""
                INSERT INTO Tags (comment_id, member_id)
                VALUES (:commentId, :memberId)
                """, Map.of("commentId", commentId, "memberId", memberId));
    }

    public void delete(int campaignId, int commentId, int userId, boolean moderator) {
        int deleted = jdbc.update("""
                DELETE FROM Comment
                WHERE campaign_id = :campaignId AND comment_id = :commentId
                  AND (:moderator OR user_id = :userId)
                """, Map.of("campaignId", campaignId, "commentId", commentId,
                        "userId", userId, "moderator", moderator));
        if (deleted == 0) {
            throw new NotFoundException("COMMENT_NOT_FOUND", "No removable comment found");
        }
    }
}
