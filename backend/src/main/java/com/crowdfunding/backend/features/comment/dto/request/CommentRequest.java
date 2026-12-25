package com.crowdfunding.backend.features.comment.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.Set;

public record CommentRequest(
        @NotBlank @Size(max = 4000) String content,
        @Positive Integer parentCommentId,
        @Size(max = 50) Set<@NotNull @Positive Integer> tags) {}
