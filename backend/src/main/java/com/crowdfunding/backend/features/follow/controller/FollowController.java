package com.crowdfunding.backend.features.follow.controller;

import com.crowdfunding.backend.features.follow.dto.FollowData.*;
import com.crowdfunding.backend.features.follow.service.FollowService;
import com.crowdfunding.backend.security.AuthUser;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class FollowController {
    private final FollowService service;

    public FollowController(FollowService service) {
        this.service = service;
    }

    @GetMapping("/api/me/following")
    public List<Creator> following(@AuthenticationPrincipal AuthUser user) {
        return service.following(user.userId());
    }

    @PutMapping("/api/creators/{id}/follow")
    public void follow(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        service.follow(user.userId(), id);
    }

    @DeleteMapping("/api/creators/{id}/follow")
    public void remove(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        service.remove(user.userId(), id);
    }

    @GetMapping("/api/creators/{id}")
    public Profile profile(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        return service.profile(id, user == null?0:user.userId());
    }
}
