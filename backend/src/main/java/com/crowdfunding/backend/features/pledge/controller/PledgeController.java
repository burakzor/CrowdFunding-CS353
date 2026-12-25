package com.crowdfunding.backend.features.pledge.controller;

import com.crowdfunding.backend.features.pledge.dto.request.PledgeCheckRequest;
import com.crowdfunding.backend.features.pledge.dto.request.PledgeRequest;
import com.crowdfunding.backend.features.pledge.dto.response.PledgeCheckResponse;
import com.crowdfunding.backend.features.pledge.dto.response.PledgeConfirmationResponse;
import com.crowdfunding.backend.features.pledge.dto.response.PledgeResponse;
import com.crowdfunding.backend.features.pledge.dto.response.ReferrerResponse;
import com.crowdfunding.backend.features.pledge.dto.response.ShippingOptionResponse;
import com.crowdfunding.backend.features.pledge.service.PledgeService;
import com.crowdfunding.backend.security.AuthUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Under /api/pledges rather than /api/campaigns, because GET /api/campaigns/** is public. */
@RestController
@RequestMapping("/api/pledges")
public class PledgeController {

    private final PledgeService pledgeService;

    public PledgeController(PledgeService pledgeService) {
        this.pledgeService = pledgeService;
    }

    @GetMapping
    public List<PledgeResponse> getPledges(@AuthenticationPrincipal AuthUser user) {
        return pledgeService.getPledges(user.userId());
    }

    @GetMapping("/{campaignId}")
    public PledgeResponse getPledge(@AuthenticationPrincipal AuthUser user, @PathVariable int campaignId) {
        return pledgeService.getPledge(user.userId(), campaignId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PledgeConfirmationResponse confirmPledge(@AuthenticationPrincipal AuthUser user,
                                                    @Valid @RequestBody PledgeRequest request) {
        return pledgeService.confirmPledge(user.userId(), request);
    }

    @GetMapping("/shipping-options")
    public List<ShippingOptionResponse> getShippingOptions(@RequestParam int campaignId, @RequestParam int tierNo) {
        return pledgeService.getShippingOptions(campaignId, tierNo);
    }

    @GetMapping("/referrers/{referrerId}")
    public ReferrerResponse getReferrer(@AuthenticationPrincipal AuthUser user, @PathVariable int referrerId,
                                        @RequestParam(required = false) Integer campaignId) {
        return pledgeService.getReferrer(user.userId(), referrerId, campaignId);
    }

    @PostMapping("/check")
    public PledgeCheckResponse checkPledge(@AuthenticationPrincipal AuthUser user,
                                           @Valid @RequestBody PledgeCheckRequest request) {
        return pledgeService.checkPledge(user.userId(), request);
    }
}
