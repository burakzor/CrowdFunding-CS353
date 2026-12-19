package com.crowdfunding.backend.features.comment.service;

import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.features.comment.dto.request.CommentRequest;
import com.crowdfunding.backend.features.comment.dto.response.CommentResponse;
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
    private final CommentRepository commentRepository;
    private final CampaignService campaignService;
    private final NotificationService notificationService;

    public CommentService(CommentRepository commentRepository, CampaignService campaignService,
                          NotificationService notificationService) {
        this.commentRepository = commentRepository;
        this.campaignService = campaignService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> list(int campaignId, AuthUser user) {
        campaignService.readable(campaignId, user);
        return commentRepository.list(campaignId);
    }

    @Transactional
    public int add(int campaignId, AuthUser user, CommentRequest request) {
        var access = campaignService.readable(campaignId, user);
        if (!Set.of("LIVE", "SUCCESSFUL", "FAILED").contains(access.status())) {
            throw new ConflictException("COMMENTS_CLOSED", "Comments are closed for this campaign");
        }
        Set<Integer> tags = request.tags() == null ? Set.of() : request.tags();
        if (!tags.isEmpty() && !commentRepository.areTeamMembers(campaignId, tags)) {
            throw new BusinessRuleException("INVALID_COMMENT_TAG", "Only members of this campaign team can be tagged");
        }
        if (request.parentCommentId() != null
                && !commentRepository.hasParent(campaignId, request.parentCommentId())) {
            throw new ConflictException("COMMENT_PARENT_MISMATCH", "Parent comment does not belong to this campaign");
        }
        int commentId = commentRepository.add(campaignId, user.userId(), request);
        for (int memberId : tags) {
            commentRepository.tag(commentId, memberId);
            if (memberId != user.userId()) {
                notificationService.notify(memberId, campaignId, NotificationType.TAGGED_IN_COMMENT,
                        user.userName() + " tagged you in a comment");
            }
        }
        return commentId;
    }

    @Transactional
    public void delete(int campaignId, int commentId, AuthUser user) {
        var access = campaignService.readable(campaignId, user);
        boolean moderator = user.role() == AuthUser.Role.ADMIN || campaignService.canManage(access, user.userId());
        commentRepository.delete(campaignId, commentId, user.userId(), moderator);
    }
}
