package com.crowdfunding.backend.features.comment.controller;

import com.crowdfunding.backend.features.comment.dto.CommentData.*;
import com.crowdfunding.backend.features.comment.service.CommentService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CommentController {
    private final CommentService service;

    public CommentController(CommentService service) {
        this.service = service;
    }

    @GetMapping("/api/campaigns/{id}/comments")
    public List<Entry> list(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        return service.list(id, user);
    }

    @PostMapping("/api/campaigns/{id}/comments")
    public int add(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @Valid @RequestBody Post post) {
        return service.add(id, user, post);
    }

    @DeleteMapping("/api/campaigns/{id}/comments/{key}")
    public void delete(@PathVariable int id, @PathVariable int key, @AuthenticationPrincipal AuthUser user) {
        service.delete(id, key, user);
    }
}
