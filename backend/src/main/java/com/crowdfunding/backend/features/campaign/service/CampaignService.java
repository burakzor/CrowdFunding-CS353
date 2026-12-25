package com.crowdfunding.backend.features.campaign.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.common.exception.UnauthorizedException;
import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.campaign.dto.request.CampaignRequest;
import com.crowdfunding.backend.features.campaign.dto.request.ReviewRequest;
import com.crowdfunding.backend.features.campaign.dto.request.StretchGoalRequest;
import com.crowdfunding.backend.features.campaign.dto.response.CampaignResponse;
import com.crowdfunding.backend.features.campaign.dto.response.EligibilityResponse;
import com.crowdfunding.backend.features.campaign.dto.response.InvitationCandidateResponse;
import com.crowdfunding.backend.features.campaign.dto.response.InvitationResponse;
import com.crowdfunding.backend.features.campaign.dto.response.PendingInvitationResponse;
import com.crowdfunding.backend.features.campaign.dto.response.StretchGoalResponse;
import com.crowdfunding.backend.features.campaign.dto.response.TeamMemberResponse;
import com.crowdfunding.backend.features.campaign.model.CampaignAccess;
import com.crowdfunding.backend.features.campaign.model.CampaignFilter;
import com.crowdfunding.backend.features.campaign.repository.CampaignRepository;
import com.crowdfunding.backend.features.category.service.CategoryService;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.features.pledge.service.PledgeReleaseService;
import com.crowdfunding.backend.features.reward.repository.RewardRepository;
import com.crowdfunding.backend.features.user.service.UserService;
import com.crowdfunding.backend.security.AuthUser;
import java.util.List;
import java.util.Set;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CampaignService {
    private static final Set<String> TEAM_ROLES = Set.of(
            "MANAGER", "DESIGNER", "ENGINEER", "MARKETER", "DEVELOPER", "OTHER");
    private final CampaignRepository campaignRepository;
    private final UserService userService;
    private final NotificationService notificationService;
    private final CategoryService categoryService;
    private final RewardRepository rewardRepository;
    private final PledgeReleaseService pledgeReleaseService;

    public CampaignService(CampaignRepository campaignRepository, UserService userService,
                           NotificationService notificationService, CategoryService categoryService,
                           RewardRepository rewardRepository, PledgeReleaseService pledgeReleaseService) {
        this.campaignRepository = campaignRepository;
        this.userService = userService;
        this.notificationService = notificationService;
        this.categoryService = categoryService;
        this.rewardRepository = rewardRepository;
        this.pledgeReleaseService = pledgeReleaseService;
    }

    @Transactional(readOnly = true)
    public CampaignAccess readable(int campaignId, AuthUser user) {
        int viewerId = user == null ? 0 : user.userId();
        var access = campaignRepository.access(campaignId, viewerId, false);
        boolean privateCampaign = Set.of("DRAFT", "REJECTED", "PENDING_REVIEW").contains(access.status());
        if (privateCampaign && viewerId != access.owner() && !access.team()
                && (user == null || user.role() != AuthUser.Role.ADMIN)) {
            throw new NotFoundException("CAMPAIGN_NOT_FOUND", "Campaign not found");
        }
        return access;
    }

    public boolean canManage(CampaignAccess access, int userId) {
        return access.owner() == userId || access.manager();
    }

    @Transactional
    public void requireEditor(int campaignId, int userId) {
        var access = campaignRepository.access(campaignId, userId, true);
        if (!canManage(access, userId)) {
            throw new ForbiddenException("CAMPAIGN_EDITOR_REQUIRED", "Creator or manager required");
        }
        if (!Set.of("DRAFT", "REJECTED").contains(access.status())) {
            throw new ConflictException("CAMPAIGN_NOT_EDITABLE", "Only drafts and rejected campaigns are editable");
        }
    }

    @Transactional(readOnly = true)
    public CampaignResponse detail(int campaignId, AuthUser user) {
        readable(campaignId, user);
        return campaignRepository.list(0, campaignId, false).getFirst();
    }

    @Transactional(readOnly = true)
    public PageResponse<CampaignResponse> explore(CampaignFilter filter) {
        if (filter.page() < 0 || filter.size() < 1 || filter.size() > 100
                || (filter.categoryId() != null && filter.categoryId() < 0)
                || (filter.minProgress() != null && filter.minProgress() < 0)
                || (filter.maxProgress() != null && filter.maxProgress() < 0)
                || !Set.of("NEWEST", "ENDING_SOON", "MOST_FUNDED").contains(filter.sort())
                || (filter.daysLeft() != null && !Set.of(3, 7, 14, 30).contains(filter.daysLeft()))
                || (filter.minProgress() != null && filter.maxProgress() != null
                    && filter.minProgress() > filter.maxProgress())) {
            throw new BadRequestException("INVALID_CAMPAIGN_FILTER", "Invalid campaign filters");
        }
        return campaignRepository.explore(filter);
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> creatorCampaigns(int creatorId) {
        List<CampaignResponse> campaigns = campaignRepository.publicCampaigns(creatorId);
        if (campaigns.isEmpty() && !campaignRepository.creatorExists(creatorId)) {
            throw new NotFoundException("CREATOR_NOT_FOUND", "Creator not found");
        }
        return campaigns;
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> mine(int userId) {
        return campaignRepository.list(userId, 0, false);
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> queue() {
        return campaignRepository.list(0, 0, true);
    }

    @Transactional
    public int create(int userId, CampaignRequest draft) {
        categoryService.requireExists(draft.categoryId());
        userService.ensureCreator(userId);
        return campaignRepository.save(userId, 0, draft);
    }

    @Transactional
    public void edit(int campaignId, int userId, CampaignRequest draft) {
        requireEditor(campaignId, userId);
        categoryService.requireExists(draft.categoryId());
        campaignRepository.save(userId, campaignId, draft);
    }

    @Transactional
    public void submit(int campaignId, int userId) {
        requireEditor(campaignId, userId);
        rewardRepository.requireDeliverableTiers(campaignId, null, null);
        rewardRepository.requireDeliveryAfterDeadline(campaignId);
        campaignRepository.submit(campaignId);
    }

    @Transactional
    public void review(int campaignId, int adminId, ReviewRequest request) {
        var access = campaignRepository.access(campaignId, adminId, true);
        if (!access.status().equals("PENDING_REVIEW")) {
            throw new ConflictException("CAMPAIGN_NOT_PENDING", "Campaign is not pending review");
        }
        if (!request.approve() && (request.reason() == null || request.reason().isBlank())) {
            throw new BadRequestException("REJECTION_REASON_REQUIRED", "Rejection requires a reason");
        }
        // Older pending campaigns can contain tiers saved before delivery checks were added.
        if (request.approve()) {
            rewardRepository.requireDeliverableTiers(campaignId, null, null);
        }
        campaignRepository.review(campaignId, adminId, request);
        NotificationType type = request.approve()
                ? NotificationType.CAMPAIGN_APPROVED : NotificationType.CAMPAIGN_REJECTED;
        // notifyTeam includes the creator. T2 independently handles followers on approval.
        notificationService.notifyTeam(campaignId, type, request.approve() ? "Campaign approved" : request.reason());
    }

    /** The campaign lock serializes suspension with pledge confirmation and deadline settlement. */
    @Transactional
    public void changeStatus(int campaignId, String status) {
        campaignRepository.access(campaignId, 0, true);
        NotificationType type = switch (status) {
            case "SUSPENDED" -> NotificationType.CAMPAIGN_SUSPENDED;
            case "SUCCESSFUL" -> NotificationType.CAMPAIGN_FUNDED;
            case "FAILED" -> NotificationType.CAMPAIGN_FAILED;
            default -> throw new BadRequestException("INVALID_TERMINAL_STATUS", "Unknown terminal status");
        };
        campaignRepository.transition(campaignId, status);
        if (type == NotificationType.CAMPAIGN_SUSPENDED) {
            // releasePledges also notifies the backers while their pledges are still HELD.
            pledgeReleaseService.releasePledges(campaignId, type, "Campaign suspended. Your pledge was released.");
            notificationService.notifyTeam(campaignId, type, "Campaign suspended by an administrator.");
            return;
        }
        String message = "Campaign status: " + status;
        notificationService.notifyTeam(campaignId, type, message);
        notificationService.notifyBackers(campaignId, type, message);
    }

    @Transactional(readOnly = true)
    public List<InvitationCandidateResponse> searchInvitees(int campaignId, AuthUser user, String q) {
        // SecurityConfig allows anonymous campaign GETs. Invitation search is owner-only.
        if (user == null) {
            throw new UnauthorizedException("LOGIN_REQUIRED", "Sign in to search for team members");
        }
        requireInvitationOwner(campaignId, user.userId(), false);
        String query = q.strip();
        if (query.length() < 2 || query.length() > 255) {
            throw new BadRequestException("INVALID_INVITATION_QUERY", "Enter between 2 and 255 characters");
        }
        return campaignRepository.searchInvitees(campaignId, user.userId(), query);
    }

    @Transactional(readOnly = true)
    public List<PendingInvitationResponse> pendingInvitations(int campaignId, AuthUser user) {
        // SecurityConfig allows anonymous campaign GETs. Pending invitations are owner-only.
        if (user == null) {
            throw new UnauthorizedException("LOGIN_REQUIRED", "Sign in to see the invitations");
        }
        requireInvitationOwner(campaignId, user.userId(), false);
        return campaignRepository.pendingInvitations(campaignId);
    }

    private CampaignAccess requireInvitationOwner(int campaignId, int userId, boolean lock) {
        var access = campaignRepository.access(campaignId, userId, lock);
        if (access.owner() != userId) {
            throw new ForbiddenException("CAMPAIGN_OWNER_REQUIRED", "Only the creator can manage invitations");
        }
        return access;
    }

    private static void requireOpenTeam(CampaignAccess access) {
        if (Set.of("SUCCESSFUL", "FAILED", "SUSPENDED").contains(access.status())) {
            throw new ConflictException("CAMPAIGN_NOT_EDITABLE", "The campaign is over, so nobody can join its team");
        }
    }

    @Transactional
    public InvitationResponse invite(int campaignId, int userId, int memberId, String role) {
        requireOpenTeam(requireInvitationOwner(campaignId, userId, true));
        if (!campaignRepository.activeMemberExists(memberId)) {
            throw new NotFoundException("MEMBER_NOT_FOUND", "Member not found");
        }
        if (memberId == userId || !TEAM_ROLES.contains(role)) {
            throw new BadRequestException("INVALID_TEAM_INVITATION", "Invalid member or role");
        }
        if (campaignRepository.hasPledge(campaignId, memberId)) {
            throw new ConflictException("BACKER_ON_TEAM", "Backers cannot join their campaign team");
        }
        var invitation = campaignRepository.invite(campaignId, memberId, role);
        notificationService.notify(memberId, campaignId, NotificationType.ADDED_TO_TEAM,
                "You have been invited to " + invitation.title());
        return invitation;
    }

    @Transactional(readOnly = true)
    public List<InvitationResponse> invitations(int memberId) {
        return campaignRepository.invitations(memberId);
    }

    @Transactional
    public void respond(int campaignId, int memberId, boolean accept) {
        var access = campaignRepository.access(campaignId, memberId, true);
        if (accept) {
            requireOpenTeam(access);
        }
        campaignRepository.respond(campaignId, memberId, accept);
    }

    @Transactional(readOnly = true)
    public List<StretchGoalResponse> goals(int campaignId, AuthUser user) {
        readable(campaignId, user);
        return campaignRepository.goals(campaignId);
    }

    @Transactional
    public int addGoal(int campaignId, int userId, StretchGoalRequest goal) {
        requireEditor(campaignId, userId);
        try {
            return campaignRepository.addGoal(campaignId, goal);
        } catch (DuplicateKeyException ex) {
            throw new ConflictException("DUPLICATE_STRETCH_GOAL", "Target amount already exists");
        }
    }

    @Transactional
    public void editGoal(int campaignId, int userId, int goalNo, StretchGoalRequest goal) {
        requireEditor(campaignId, userId);
        try {
            campaignRepository.editGoal(campaignId, goalNo, goal);
        } catch (DuplicateKeyException ex) {
            throw new ConflictException("DUPLICATE_STRETCH_GOAL", "Target amount already exists");
        }
    }

    @Transactional
    public void deleteGoal(int campaignId, int userId, int goalNo) {
        requireEditor(campaignId, userId);
        campaignRepository.deleteGoal(campaignId, goalNo);
    }

    /** P2 step 4. Call after the pledge and wallet hold, before committing the same transaction. */
    @Transactional
    public void unlockStretchGoals(int campaignId) {
        campaignRepository.unlock(campaignId);
    }

    @Transactional(readOnly = true)
    public List<TeamMemberResponse> team(int campaignId, AuthUser user) {
        readable(campaignId, user);
        return campaignRepository.team(campaignId);
    }

    @Transactional(readOnly = true)
    public EligibilityResponse eligibility(int campaignId, AuthUser user) {
        if (user == null) {
            throw new UnauthorizedException("LOGIN_REQUIRED", "Sign in to check eligibility");
        }
        if (user.role() == AuthUser.Role.ADMIN) {
            throw new ForbiddenException("MEMBER_REQUIRED", "Only members can back campaigns");
        }
        readable(campaignId, user);
        return campaignRepository.eligibility(campaignId, user.userId());
    }
}
