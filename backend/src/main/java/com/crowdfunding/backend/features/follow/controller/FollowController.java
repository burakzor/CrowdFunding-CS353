package com.crowdfunding.backend.features.follow.controller;

import com.crowdfunding.backend.features.follow.dto.response.CreatorProfileResponse;
import com.crowdfunding.backend.features.follow.dto.response.FollowedCreatorResponse;
import com.crowdfunding.backend.features.follow.service.FollowService;
import com.crowdfunding.backend.security.AuthUser;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class FollowController {
    private final FollowService followService;

    public FollowController(FollowService followService) {
        this.followService = followService;
    }

    @GetMapping("/api/me/following")
    public List<FollowedCreatorResponse> following(@AuthenticationPrincipal AuthUser user) {
        return followService.following(user.userId());
    }

    @PutMapping("/api/creators/{creatorId}/follow")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void follow(@PathVariable int creatorId,
            @AuthenticationPrincipal AuthUser user) {
        followService.follow(user.userId(), creatorId);
    }

    @DeleteMapping("/api/creators/{creatorId}/follow")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@PathVariable int creatorId,
            @AuthenticationPrincipal AuthUser user) {
        followService.remove(user.userId(), creatorId);
    }

    @GetMapping("/api/creators/{creatorId}")
    public CreatorProfileResponse profile(@PathVariable int creatorId,
            @AuthenticationPrincipal AuthUser user) {
        return followService.profile(creatorId, user == null ? 0 : user.userId());
    }
}
