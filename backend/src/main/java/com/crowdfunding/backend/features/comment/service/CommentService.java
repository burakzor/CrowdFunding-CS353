package com.crowdfunding.backend.features.comment.service;

import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.features.comment.dto.CommentData.*;
import com.crowdfunding.backend.features.comment.repository.CommentRepository;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.security.AuthUser;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CommentService {
    private final CommentRepository repo;
    private final CampaignService campaigns;
    private final NotificationService alerts;

    public CommentService(CommentRepository repo, CampaignService campaigns, NotificationService alerts) {
        this.repo = repo;
        this.campaigns = campaigns;
        this.alerts = alerts;
    }

    public List<Entry> list(int id, AuthUser user) {
        campaigns.readable(id, user);
        return repo.list(id);
    }

    @Transactional
    public int add(int id, AuthUser user, Post post) {
        var access = campaigns.readable(id, user);
        if (!Set.of("LIVE","SUCCESSFUL","FAILED").contains(access.status()))
            throw new ConflictException("Comments are closed");
        int key = repo.add(id, user.userId(), post);
        if (post.tags() != null) for (int member : post.tags()) {
            repo.tag(key, member);
            if (member != user.userId()) alerts.notify(member, id, NotificationType.TAGGED_IN_COMMENT,
                    user.userName()+" tagged you in a comment");
        }
        return key;
    }

    @Transactional
    public void delete(int id, int key, AuthUser user) {
        var access = campaigns.readable(id, user);
        repo.delete(id, key, user.userId(), user.role() == AuthUser.Role.ADMIN || campaigns.canManage(access, user.userId()));
    }
}
