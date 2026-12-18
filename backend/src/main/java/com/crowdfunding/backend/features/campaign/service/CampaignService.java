package com.crowdfunding.backend.features.campaign.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.campaign.dto.CampaignData.*;
import com.crowdfunding.backend.features.campaign.repository.CampaignRepository;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.features.user.service.UserService;
import com.crowdfunding.backend.security.AuthUser;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CampaignService {
    private final CampaignRepository repo;
    private final UserService users;
    private final NotificationService alerts;

    public CampaignService(CampaignRepository repo, UserService users, NotificationService alerts) {
        this.repo = repo;
        this.users = users;
        this.alerts = alerts;
    }

    public Access readable(int id, AuthUser user) {
        int uid = user == null ? 0 : user.userId();
        Access a = repo.access(id, uid, false);
        if (Set.of("DRAFT","REJECTED","PENDING_REVIEW").contains(a.status())
                 && uid != a.owner() && !a.team() && (user == null || user.role() != AuthUser.Role.ADMIN))
            throw new NotFoundException("Campaign not found");
        return a;
    }

    public boolean canManage(Access a, int uid) {
        return a.owner() == uid || a.manager();
    }

    public void requireEditor(int id, int uid) {
        Access a = repo.access(id, uid, true);
        if (!canManage(a, uid)) throw new ForbiddenException("Creator or manager required");
        if (!Set.of("DRAFT","REJECTED").contains(a.status()))
            throw new ConflictException("Only drafts and rejected campaigns are editable");
    }

    public Campaign detail(int id, AuthUser user) {
        readable(id, user);
        return repo.list(0, id, false).getFirst();
    }

    @Transactional(readOnly = true)
    public PageResponse<Campaign> explore(Filter f) {
        if (f.page()<0 || f.size()<1 || f.size()>100 || 
                (f.categoryId() != null && f.categoryId()<0) || 
                (f.minProgress() != null && f.minProgress()<0) || 
                (f.maxProgress() != null && f.maxProgress()<0) || 
                !Set.of("NEWEST","ENDING_SOON","MOST_FUNDED").contains(f.sort()) || 
                (f.daysLeft() != null && !Set.of(3, 7, 14, 30).contains(f.daysLeft())) || 
                (f.minProgress() != null && f.maxProgress() != null && f.minProgress()>f.maxProgress()))
            throw new BadRequestException("Invalid campaign filters");
        return repo.explore(f);
    }

    public List<Campaign> mine(int uid) {
        return repo.list(uid, 0, false);
    }

    public List<Campaign> queue() {
        return repo.list(0, 0, true);
    }

    @Transactional
    public int create(int uid, Draft draft) {
        users.ensureCreator(uid);
        return repo.save(uid, 0, draft);
    }

    @Transactional
    public void edit(int id, int uid, Draft draft) {
        requireEditor(id, uid);
        repo.save(uid, id, draft);
    }

    @Transactional
    public void submit(int id, int uid) {
        requireEditor(id, uid);
        repo.submit(id);
    }

    @Transactional
    public void review(int id, int uid, Review request) {
        Access a = repo.access(id, uid, true);
        if (!a.status().equals("PENDING_REVIEW")) throw new ConflictException("Not pending review");
        if (!request.approve() && (request.reason() == null || request.reason().isBlank()))
            throw new BadRequestException("Rejection requires a reason");
        repo.review(id, uid, request);
        alerts.notify(a.owner(), id, request.approve()?NotificationType.CAMPAIGN_APPROVED:
                NotificationType.CAMPAIGN_REJECTED, request.approve()?"Campaign approved":request.reason());
    }

    /** Called inside BE3 settlement before held pledges are released or captured. */
    @Transactional
    public void changeStatus(int id, String status) {
        repo.access(id, 0, true);
        NotificationType type = switch (status) {
            case "SUSPENDED" -> NotificationType.CAMPAIGN_SUSPENDED;
            case "SUCCESSFUL" -> NotificationType.CAMPAIGN_FUNDED;
            case "FAILED" -> NotificationType.CAMPAIGN_FAILED;
            default -> throw new BadRequestException("Unknown terminal status");
        };
        repo.transition(id, status);
        String message = "Campaign status: " + status;
        alerts.notifyTeam(id, type, message);
        alerts.notifyBackers(id, type, message);
    }

    @Transactional
    public void invite(int id, int uid, int member, String role) {
        Access a = repo.access(id, uid, true);
        if (a.owner() != uid) throw new ForbiddenException("Only the creator can invite");
        if (uid == member || !Set.of("MANAGER","DESIGNER","ENGINEER","MARKETER","DEVELOPER","OTHER").contains(role))
            throw new BadRequestException("Invalid member or role");
        repo.invite(id, member, role);
        alerts.notify(member, id, NotificationType.ADDED_TO_TEAM,"You have a campaign team invitation");
    }

    public List<Invite> invitations(int uid) {
        return repo.invitations(uid);
    }

    @Transactional
    public void respond(int id, int uid, boolean accept) {
        repo.access(id, uid, true);
        repo.respond(id, uid, accept);
    }

    public List<Goal> goals(int id, AuthUser user) {
        readable(id, user);
        return repo.goals(id);
    }

    @Transactional
    public void addGoal(int id, int uid, GoalRequest goal) {
        requireEditor(id, uid);
        repo.addGoal(id, goal);
    }

    @Transactional
    public void unlockStretchGoals(int id) { repo.unlock(id); }

    public List<Team> team(int id, AuthUser user) {
        readable(id, user);
        return repo.team(id);
    }

    public Eligibility eligibility(int id, AuthUser user) {
        readable(id, user);
        if (user == null) throw new ForbiddenException("Sign in to check eligibility");
        return repo.eligibility(id, user.userId());
    }
}
