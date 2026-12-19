package com.crowdfunding.backend.features.comment.dto.response;

import java.time.OffsetDateTime;
import java.util.List;

public record CommentResponse(
        int commentId,
        int userId,
        String userName,
        Integer parentCommentId,
        String content,
        OffsetDateTime postedAt,
        List<Integer> tags) {}
