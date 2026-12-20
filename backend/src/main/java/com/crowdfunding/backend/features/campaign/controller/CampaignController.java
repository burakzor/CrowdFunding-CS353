package com.crowdfunding.backend.features.campaign.controller;

import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.campaign.dto.request.CampaignRequest;
import com.crowdfunding.backend.features.campaign.dto.request.ReviewRequest;
import com.crowdfunding.backend.features.campaign.dto.request.StretchGoalRequest;
import com.crowdfunding.backend.features.campaign.dto.response.CampaignCreatedResponse;
import com.crowdfunding.backend.features.campaign.dto.response.CampaignResponse;
import com.crowdfunding.backend.features.campaign.dto.response.EligibilityResponse;
import com.crowdfunding.backend.features.campaign.dto.response.GoalCreatedResponse;
import com.crowdfunding.backend.features.campaign.dto.response.InvitationCandidateResponse;
import com.crowdfunding.backend.features.campaign.dto.response.InvitationResponse;
import com.crowdfunding.backend.features.campaign.dto.response.PendingInvitationResponse;
import com.crowdfunding.backend.features.campaign.dto.response.StretchGoalResponse;
import com.crowdfunding.backend.features.campaign.dto.response.TeamMemberResponse;
import com.crowdfunding.backend.features.campaign.model.CampaignFilter;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CampaignController {
    private final CampaignService campaignService;

    public CampaignController(CampaignService campaignService) {
        this.campaignService = campaignService;
    }

    @GetMapping("/api/campaigns")
    public PageResponse<CampaignResponse> explore(@RequestParam(defaultValue = "") String q,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) Integer minProgress,
            @RequestParam(required = false) Integer maxProgress,
            @RequestParam(required = false) Integer daysLeft,
            @RequestParam(defaultValue = "NEWEST") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size) {
        return campaignService.explore(new CampaignFilter(q, categoryId, minProgress, maxProgress,
                daysLeft, sort, page, size));
    }

    @GetMapping("/api/campaigns/{campaignId}")
    public CampaignResponse detail(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        return campaignService.detail(campaignId, user);
    }

    @GetMapping("/api/creators/{creatorId}/campaigns")
    public List<CampaignResponse> creatorCampaigns(@PathVariable int creatorId) {
        return campaignService.creatorCampaigns(creatorId);
    }

    @GetMapping("/api/me/campaigns")
    public List<CampaignResponse> mine(@AuthenticationPrincipal AuthUser user) {
        return campaignService.mine(user.userId());
    }

    @PostMapping("/api/campaigns")
    @ResponseStatus(HttpStatus.CREATED)
    public CampaignCreatedResponse create(@AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody CampaignRequest draft) {
        return new CampaignCreatedResponse(campaignService.create(user.userId(), draft));
    }

    @PutMapping("/api/campaigns/{campaignId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void edit(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody CampaignRequest draft) {
        campaignService.edit(campaignId, user.userId(), draft);
    }

    @PostMapping("/api/campaigns/{campaignId}/submit")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void submit(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        campaignService.submit(campaignId, user.userId());
    }

    @GetMapping("/api/admin/campaigns")
    public List<CampaignResponse> queue() {
        return campaignService.queue();
    }

    @PostMapping("/api/admin/campaigns/{campaignId}/review")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void review(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody ReviewRequest request) {
        campaignService.review(campaignId, user.userId(), request);
    }

    @PostMapping("/api/admin/campaigns/{campaignId}/suspend")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void suspend(@PathVariable int campaignId) {
        campaignService.changeStatus(campaignId, "SUSPENDED");
    }

    @GetMapping("/api/campaigns/{campaignId}/invitations/search")
    public List<InvitationCandidateResponse> searchInvitees(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user, @RequestParam String q) {
        return campaignService.searchInvitees(campaignId, user, q);
    }

    @GetMapping("/api/campaigns/{campaignId}/invitations")
    public List<PendingInvitationResponse> pendingInvitations(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        return campaignService.pendingInvitations(campaignId, user);
    }

    @PostMapping("/api/campaigns/{campaignId}/invitations/{memberId}")
    @ResponseStatus(HttpStatus.CREATED)
    public InvitationResponse invite(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @PathVariable int memberId,
            @RequestParam String role) {
        return campaignService.invite(campaignId, user.userId(), memberId, role);
    }

    @GetMapping("/api/me/invitations")
    public List<InvitationResponse> invitations(@AuthenticationPrincipal AuthUser user) {
        return campaignService.invitations(user.userId());
    }

    @PutMapping("/api/me/invitations/{campaignId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void respond(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @RequestParam boolean accept) {
        campaignService.respond(campaignId, user.userId(), accept);
    }

    @GetMapping("/api/campaigns/{campaignId}/goals")
    public List<StretchGoalResponse> goals(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        return campaignService.goals(campaignId, user);
    }

    @PostMapping("/api/campaigns/{campaignId}/goals")
    @ResponseStatus(HttpStatus.CREATED)
    public GoalCreatedResponse goal(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody StretchGoalRequest goal) {
        return new GoalCreatedResponse(campaignService.addGoal(campaignId, user.userId(), goal));
    }

    @PutMapping("/api/campaigns/{campaignId}/goals/{goalNo}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void editGoal(@PathVariable int campaignId, @PathVariable int goalNo,
            @AuthenticationPrincipal AuthUser user, @Valid @RequestBody StretchGoalRequest goal) {
        campaignService.editGoal(campaignId, user.userId(), goalNo, goal);
    }

    @DeleteMapping("/api/campaigns/{campaignId}/goals/{goalNo}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteGoal(@PathVariable int campaignId, @PathVariable int goalNo,
            @AuthenticationPrincipal AuthUser user) {
        campaignService.deleteGoal(campaignId, user.userId(), goalNo);
    }

    @GetMapping("/api/campaigns/{campaignId}/team")
    public List<TeamMemberResponse> team(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        return campaignService.team(campaignId, user);
    }

    @GetMapping("/api/campaigns/{campaignId}/eligibility")
    public EligibilityResponse eligibility(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        return campaignService.eligibility(campaignId, user);
    }
}
