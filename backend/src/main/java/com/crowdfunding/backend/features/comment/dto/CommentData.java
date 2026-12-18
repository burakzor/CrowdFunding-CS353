package com.crowdfunding.backend.features.comment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Set;

public final class CommentData {
    private CommentData() {}

    public record Post(@NotBlank String content, @Positive Integer parentCommentId,
            @Size(max = 50) Set<@NotNull @Positive Integer> tags) {}
    public record Entry(int commentId, int userId, String userName, Integer parentCommentId,
            String content, OffsetDateTime postedAt, List<Integer> tags) {}
}
