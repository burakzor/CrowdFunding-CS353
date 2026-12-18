package com.crowdfunding.backend.features.reward.controller;

import com.crowdfunding.backend.features.reward.dto.RewardData.*;
import com.crowdfunding.backend.features.reward.service.RewardService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class RewardController {
    private final RewardService service;

    public RewardController(RewardService service) {
        this.service = service;
    }

    @GetMapping("/api/regions")
    public List<Region> regions() {
        return service.regions();
    }

    @GetMapping("/api/campaigns/{id}/tiers")
    public List<Tier> tiers(@RequestParam(required = false) Integer regionId, @PathVariable int id,
            @AuthenticationPrincipal AuthUser user) {
        return service.tiers(id, user, regionId);
    }

    @GetMapping("/api/campaigns/{id}/items")
    public List<Item> items(@PathVariable int id, @AuthenticationPrincipal AuthUser user) {
        return service.items(id, user);
    }

    @PostMapping("/api/campaigns/{id}/items")
    public int addItem(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @Valid @RequestBody ItemRequest item) {
        return service.addItem(id, user.userId(), item);
    }

    @PostMapping("/api/campaigns/{id}/tiers")
    public int add(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @Valid @RequestBody TierRequest tier) {
        return service.save(id, user.userId(), null, tier);
    }

    @PutMapping("/api/campaigns/{id}/tiers/{no}")
    public int edit(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @PathVariable int no,
            @Valid @RequestBody TierRequest tier) {
        return service.save(id, user.userId(), no, tier);
    }

    @DeleteMapping("/api/campaigns/{id}/tiers/{no}")
    public void delete(@PathVariable int id, @AuthenticationPrincipal AuthUser user, @PathVariable int no) {
        service.delete(id, user.userId(), no);
    }

    @GetMapping("/api/campaigns/{id}/tiers/{no}/regions")
    public List<Destination> destinations(@PathVariable int id, @PathVariable int no,
            @AuthenticationPrincipal AuthUser user) {
        return service.destinations(id, no, user);
    }
}
