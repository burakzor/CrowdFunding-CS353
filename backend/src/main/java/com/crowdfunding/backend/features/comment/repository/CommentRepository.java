package com.crowdfunding.backend.features.comment.repository;

import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.comment.dto.CommentData.*;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CommentRepository {
    private final NamedParameterJdbcTemplate db;

    public CommentRepository(NamedParameterJdbcTemplate db) {
        this.db = db;
    }

    private static final RowMapper<Entry> ROW = (r, n) -> new Entry(r.getInt(1), r.getInt(2),
            r.getString(3), r.getObject(4, Integer.class), r.getString(5), r.getObject(6, OffsetDateTime.class),
            Arrays.asList((Integer[])r.getArray(7).getArray()));

    public List<Entry> list(int id) {
        return db.query("""
                SELECT comment_id,user_id,user_name,parent_comment_id,content,posted_at,
                ARRAY(SELECT member_id FROM Tags t WHERE t.comment_id=c.comment_id ORDER BY member_id)
                FROM Comment c JOIN Users USING(user_id) WHERE campaign_id=:id ORDER BY posted_at,comment_id
                """,
                Map.of("id", id), ROW);
    }

    public int add(int id, int uid, Post post) {
        var args = new HashMap<String, Object>();
        args.put("id", id);
        args.put("uid", uid);
        args.put("content", post.content());
        args.put("parent", post.parentCommentId());
        return db.queryForObject("""
                INSERT INTO Comment(campaign_id,user_id,content,parent_comment_id)
                VALUES(:id,:uid,:content,:parent) RETURNING comment_id
                """, args, Integer.class);
    }

    public void tag(int key, int member) {
        db.update("""
                INSERT INTO Tags(comment_id,member_id) VALUES(:key,:member)
                """, Map.of("key", key,"member", member));
    }

    public void delete(int id, int key, int uid, boolean moderator) {
        if (db.update("""
                DELETE FROM Comment WHERE campaign_id=:id AND comment_id=:key
                AND (:moderator OR user_id=:uid)
                """, Map.of("id", id,"key", key,"uid", uid,"moderator", moderator)) == 0)
            throw new NotFoundException("No removable comment");
    }
}
