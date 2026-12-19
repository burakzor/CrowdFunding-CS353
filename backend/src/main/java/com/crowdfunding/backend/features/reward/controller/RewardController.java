package com.crowdfunding.backend.features.reward.controller;

import com.crowdfunding.backend.features.reward.dto.request.ItemRequest;
import com.crowdfunding.backend.features.reward.dto.request.TierRequest;
import com.crowdfunding.backend.features.reward.dto.response.DestinationResponse;
import com.crowdfunding.backend.features.reward.dto.response.ItemCreatedResponse;
import com.crowdfunding.backend.features.reward.dto.response.ItemResponse;
import com.crowdfunding.backend.features.reward.dto.response.RegionResponse;
import com.crowdfunding.backend.features.reward.dto.response.TierCreatedResponse;
import com.crowdfunding.backend.features.reward.dto.response.TierResponse;
import com.crowdfunding.backend.features.reward.service.RewardService;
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
public class RewardController {
    private final RewardService rewardService;

    public RewardController(RewardService rewardService) {
        this.rewardService = rewardService;
    }

    @GetMapping("/api/regions")
    public List<RegionResponse> regions() {
        return rewardService.regions();
    }

    @GetMapping("/api/campaigns/{campaignId}/tiers")
    public List<TierResponse> tiers(@RequestParam(required = false) Integer regionId,
            @PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        return rewardService.tiers(campaignId, user, regionId);
    }

    @GetMapping("/api/campaigns/{campaignId}/items")
    public List<ItemResponse> items(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user) {
        return rewardService.items(campaignId, user);
    }

    @PostMapping("/api/campaigns/{campaignId}/items")
    @ResponseStatus(HttpStatus.CREATED)
    public ItemCreatedResponse addItem(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody ItemRequest item) {
        return new ItemCreatedResponse(rewardService.addItem(campaignId, user.userId(), item));
    }

    @PutMapping("/api/campaigns/{campaignId}/items/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void editItem(@PathVariable int campaignId, @PathVariable int itemId,
            @AuthenticationPrincipal AuthUser user, @Valid @RequestBody ItemRequest item) {
        rewardService.editItem(campaignId, user.userId(), itemId, item);
    }

    @DeleteMapping("/api/campaigns/{campaignId}/items/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(@PathVariable int campaignId, @PathVariable int itemId,
            @AuthenticationPrincipal AuthUser user) {
        rewardService.deleteItem(campaignId, user.userId(), itemId);
    }

    @PostMapping("/api/campaigns/{campaignId}/tiers")
    @ResponseStatus(HttpStatus.CREATED)
    public TierCreatedResponse add(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody TierRequest tier) {
        return new TierCreatedResponse(rewardService.save(campaignId, user.userId(), null, tier));
    }

    @PutMapping("/api/campaigns/{campaignId}/tiers/{tierNo}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void edit(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @PathVariable int tierNo,
            @Valid @RequestBody TierRequest tier) {
        rewardService.save(campaignId, user.userId(), tierNo, tier);
    }

    @DeleteMapping("/api/campaigns/{campaignId}/tiers/{tierNo}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable int campaignId,
            @AuthenticationPrincipal AuthUser user,
            @PathVariable int tierNo) {
        rewardService.delete(campaignId, user.userId(), tierNo);
    }

    @GetMapping("/api/campaigns/{campaignId}/tiers/{tierNo}/regions")
    public List<DestinationResponse> destinations(@PathVariable int campaignId,
            @PathVariable int tierNo,
            @AuthenticationPrincipal AuthUser user) {
        return rewardService.destinations(campaignId, user, tierNo);
    }
}
