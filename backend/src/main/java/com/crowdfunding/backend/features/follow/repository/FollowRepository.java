package com.crowdfunding.backend.features.follow.repository;

import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.follow.dto.FollowData.*;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class FollowRepository {
    private final NamedParameterJdbcTemplate db;

    public FollowRepository(NamedParameterJdbcTemplate db) {
        this.db = db;
    }

    private static final RowMapper<Creator> ROW = (r, n) ->
            new Creator(r.getInt(1), r.getString(2), r.getObject(3, OffsetDateTime.class), r.getString(4), r.getLong(5), r.getLong(6));

    public List<Creator> following(int uid) {
        return db.query("""
                SELECT creator_id,user_name,followed_since,cr.bio,
                (SELECT count(*) FROM Campaign WHERE creator_id=f.creator_id AND status='LIVE'),
                (SELECT count(*) FROM Follows WHERE creator_id=f.creator_id)
                FROM Follows f JOIN Creator cr ON cr.user_id=f.creator_id
                JOIN Users u ON u.user_id=f.creator_id WHERE backer_id=:uid ORDER BY followed_since DESC
                """, Map.of("uid", uid), ROW);
    }

    public void follow(int uid, int id) {
        db.update("""
                INSERT INTO Follows(backer_id,creator_id) VALUES(:uid,:id) ON CONFLICT DO NOTHING
                """,
                Map.of("uid", uid,"id", id));
    }

    public void remove(int uid, int id) {
        db.update("""
                DELETE FROM Follows WHERE backer_id=:uid AND creator_id=:id
                """, Map.of("uid", uid,"id", id));
    }

    private static final RowMapper<Profile> PROFILE = (r, n) ->
            new Profile(r.getString(1), r.getString(2), r.getLong(3), r.getBoolean(4));

    public Profile profile(int id, int uid) {
        return db.query("""
                SELECT user_name,bio,count(f.backer_id),count(*) FILTER(WHERE backer_id=:uid)>0
                FROM Creator JOIN Users USING(user_id) LEFT JOIN Follows f ON f.creator_id=user_id
                WHERE user_id=:id GROUP BY user_name,bio
                """, Map.of("id", id,"uid", uid), PROFILE).stream().findFirst()
                .orElseThrow(() -> new NotFoundException("Creator not found"));
    }
}
