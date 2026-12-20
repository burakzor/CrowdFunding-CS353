package com.crowdfunding.backend.features.follow.repository;

import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.follow.dto.response.CreatorProfileResponse;
import com.crowdfunding.backend.features.follow.dto.response.FollowedCreatorResponse;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class FollowRepository {
    private static final RowMapper<FollowedCreatorResponse> FOLLOW_MAPPER = (rs, rowNum) ->
            new FollowedCreatorResponse(rs.getInt("creator_id"), rs.getString("user_name"), rs.getString("full_name"),
                    rs.getObject("followed_since", OffsetDateTime.class), rs.getString("bio"),
                    rs.getLong("live_campaigns"), rs.getLong("follower_count"));
    private static final RowMapper<CreatorProfileResponse> PROFILE_MAPPER = (rs, rowNum) ->
            new CreatorProfileResponse(rs.getString("user_name"), rs.getString("full_name"), rs.getString("bio"),
                    rs.getLong("follower_count"), rs.getBoolean("following"));

    private final NamedParameterJdbcTemplate jdbc;

    public FollowRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public boolean creatorExists(int creatorId) {
        return !jdbc.queryForList("""
                SELECT user_id FROM Creator WHERE user_id = :creatorId FOR KEY SHARE
                """, Map.of("creatorId", creatorId), Integer.class).isEmpty();
    }

    // F1. Retrying the request keeps the original timestamp.
    public void follow(int backerId, int creatorId) {
        jdbc.update("""
                INSERT INTO Follows (backer_id, creator_id)
                VALUES (:backerId, :creatorId)
                ON CONFLICT (backer_id, creator_id) DO NOTHING
                """, Map.of("backerId", backerId, "creatorId", creatorId));
    }

    // F2.
    public void remove(int backerId, int creatorId) {
        jdbc.update("""
                DELETE FROM Follows
                WHERE backer_id = :backerId AND creator_id = :creatorId
                """, Map.of("backerId", backerId, "creatorId", creatorId));
    }

    // F3, F4. Public profile with the current viewer's follow state.
    public CreatorProfileResponse profile(int creatorId, int viewerId) {
        return jdbc.query("""
                SELECT u.user_name, u.full_name, c.bio, COUNT(f.backer_id) AS follower_count,
                       COUNT(*) FILTER (WHERE f.backer_id = :viewerId) > 0 AS following
                FROM Creator c
                JOIN Users u USING (user_id)
                LEFT JOIN Follows f ON f.creator_id = c.user_id
                WHERE c.user_id = :creatorId
                GROUP BY u.user_name, u.full_name, c.bio
                """, Map.of("creatorId", creatorId, "viewerId", viewerId), PROFILE_MAPPER)
                .stream().findFirst().orElseThrow(() -> new NotFoundException("CREATOR_NOT_FOUND", "Creator not found"));
    }

    // F5. Count campaigns and followers independently to avoid multiplying rows.
    public List<FollowedCreatorResponse> following(int backerId) {
        return jdbc.query("""
                SELECT f.creator_id, u.user_name, u.full_name, f.followed_since, c.bio,
                       (SELECT COUNT(*) FROM Campaign ca
                        WHERE ca.creator_id = f.creator_id AND ca.status = 'LIVE') AS live_campaigns,
                       (SELECT COUNT(*) FROM Follows f2
                        WHERE f2.creator_id = f.creator_id) AS follower_count
                FROM Follows f
                JOIN Creator c ON c.user_id = f.creator_id
                JOIN Users u ON u.user_id = f.creator_id
                WHERE f.backer_id = :backerId
                ORDER BY f.followed_since DESC, f.creator_id
                """, Map.of("backerId", backerId), FOLLOW_MAPPER);
    }
}
