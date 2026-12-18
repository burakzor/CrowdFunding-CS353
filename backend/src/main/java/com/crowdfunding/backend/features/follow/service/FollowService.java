package com.crowdfunding.backend.features.follow.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.follow.dto.response.CreatorProfileResponse;
import com.crowdfunding.backend.features.follow.dto.response.FollowedCreatorResponse;
import com.crowdfunding.backend.features.follow.repository.FollowRepository;
import com.crowdfunding.backend.features.user.service.UserService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FollowService {
    private final FollowRepository followRepository;
    private final UserService userService;

    public FollowService(FollowRepository followRepository, UserService userService) {
        this.followRepository = followRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<FollowedCreatorResponse> following(int backerId) {
        return followRepository.following(backerId);
    }

    @Transactional
    public void follow(int backerId, int creatorId) {
        userService.requireActiveBacker(backerId);
        if (!followRepository.creatorExists(creatorId)) {
            throw new NotFoundException("CREATOR_NOT_FOUND", "Creator not found");
        }
        if (backerId == creatorId) {
            throw new BadRequestException("SELF_FOLLOW", "Cannot follow yourself");
        }
        followRepository.follow(backerId, creatorId);
    }

    @Transactional
    public void remove(int backerId, int creatorId) {
        followRepository.remove(backerId, creatorId);
    }

    @Transactional(readOnly = true)
    public CreatorProfileResponse profile(int creatorId, int viewerId) {
        return followRepository.profile(creatorId, viewerId);
    }
}
