package com.crowdfunding.backend.features.comment.controller;

import com.crowdfunding.backend.features.comment.dto.request.CommentRequest;
import com.crowdfunding.backend.features.comment.dto.response.CommentCreatedResponse;
import com.crowdfunding.backend.features.comment.dto.response.CommentResponse;
import com.crowdfunding.backend.features.comment.service.CommentService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CommentController {
    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @GetMapping("/api/campaigns/{campaignId}/comments")
    public List<CommentResponse> list(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        return commentService.list(campaignId, user);
    }

    @PostMapping("/api/campaigns/{campaignId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentCreatedResponse add(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody CommentRequest post) {
        return new CommentCreatedResponse(commentService.add(campaignId, user, post));
    }

    @DeleteMapping("/api/campaigns/{campaignId}/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable int campaignId,
            @PathVariable int commentId,
            @AuthenticationPrincipal AuthUser user) {
        commentService.delete(campaignId, commentId, user);
    }
}
