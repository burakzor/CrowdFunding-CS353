package com.crowdfunding.backend.features.campaign.controller;

import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.campaign.dto.CampaignData.*;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CampaignController {
    private final CampaignService service;

    public CampaignController(CampaignService service) {
        this.service = service;
    }

    @GetMapping("/api/campaigns")
    public PageResponse<Campaign> explore(@RequestParam(defaultValue="") String q,
            @RequestParam(required = false) Integer categoryId, @RequestParam(required = false) Integer minProgress,
            @RequestParam(required = false) Integer maxProgress, @RequestParam(required = false) Integer daysLeft,
            @RequestParam(defaultValue="NEWEST") String sort, @RequestParam(defaultValue="0") int page,
            @RequestParam(defaultValue="24") int size) {
        return service.explore(new Filter(q, categoryId, minProgress, maxProgress, daysLeft, sort, page, size));
    }

    @GetMapping("/api/campaigns/{id}")
    public Campaign detail(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        return service.detail(id, user);
    }

    @GetMapping("/api/me/campaigns")
    public List<Campaign> mine(@AuthenticationPrincipal AuthUser user) {
        return service.mine(user.userId());
    }

    @PostMapping("/api/campaigns")
    public int create(@AuthenticationPrincipal AuthUser user, @Valid @RequestBody Draft draft) {
        return service.create(user.userId(), draft);
    }

    @PutMapping("/api/campaigns/{id}")
    public void edit(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @Valid @RequestBody Draft draft) {
        service.edit(id, user.userId(), draft);
    }

    @PostMapping("/api/campaigns/{id}/submit")
    public void submit(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        service.submit(id, user.userId());
    }

    @GetMapping("/api/admin/campaigns")
    public List<Campaign> queue() {
        return service.queue();
    }

    @PostMapping("/api/admin/campaigns/{id}/review")
    public void review(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @Valid @RequestBody Review request) {
        service.review(id, user.userId(), request);
    }

    @PostMapping("/api/campaigns/{id}/invitations/{member}")
    public void invite(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @PathVariable int member,
            @RequestParam String role) {
        service.invite(id, user.userId(), member, role);
    }

    @GetMapping("/api/me/invitations")
    public List<Invite> invitations(@AuthenticationPrincipal AuthUser user) {
        return service.invitations(user.userId());
    }

    @PutMapping("/api/me/invitations/{id}")
    public void respond(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @RequestParam boolean accept) {
        service.respond(id, user.userId(), accept);
    }

    @GetMapping("/api/campaigns/{id}/goals")
    public List<Goal> goals(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        return service.goals(id, user);
    }

    @PostMapping("/api/campaigns/{id}/goals")
    public void goal(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @Valid @RequestBody GoalRequest goal) {
        service.addGoal(id, user.userId(), goal);
    }

    @GetMapping("/api/campaigns/{id}/team")
    public List<Team> team(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        return service.team(id, user);
    }

    @GetMapping("/api/campaigns/{id}/eligibility")
    public Eligibility eligibility(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        return service.eligibility(id, user);
    }
}
