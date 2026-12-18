package com.crowdfunding.backend.features.follow.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.features.follow.dto.FollowData.*;
import com.crowdfunding.backend.features.follow.repository.FollowRepository;
import com.crowdfunding.backend.features.user.service.UserService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FollowService {
    private final FollowRepository repo;
    private final UserService users;

    public FollowService(FollowRepository repo, UserService users) {
        this.repo = repo;
        this.users = users;
    }

    public List<Creator> following(int uid) {
        return repo.following(uid);
    }

    @Transactional
    public void follow(int uid, int id) {
        users.requireActiveBacker(uid);
        if (uid == id) throw new BadRequestException("Cannot follow yourself");
        repo.follow(uid, id);
    }

    @Transactional
    public void remove(int uid, int id) { repo.remove(uid, id); }
    public Profile profile(int id, int uid) {
        return repo.profile(id, uid);
    }
}
