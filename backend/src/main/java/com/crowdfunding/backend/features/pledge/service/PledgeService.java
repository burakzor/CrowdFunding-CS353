package com.crowdfunding.backend.features.pledge.service;

import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.pledge.dto.request.PledgeCheckRequest;
import com.crowdfunding.backend.features.pledge.dto.request.PledgeRequest;
import com.crowdfunding.backend.features.pledge.dto.response.PledgeCheckResponse;
import com.crowdfunding.backend.features.pledge.dto.response.PledgeConfirmationResponse;
import com.crowdfunding.backend.features.pledge.dto.response.PledgeResponse;
import com.crowdfunding.backend.features.pledge.dto.response.ReferrerResponse;
import com.crowdfunding.backend.features.pledge.dto.response.ShippingOptionResponse;
import com.crowdfunding.backend.features.pledge.model.CampaignTotals;
import com.crowdfunding.backend.features.pledge.model.Pledge;
import com.crowdfunding.backend.features.pledge.model.PledgeDownload;
import com.crowdfunding.backend.features.pledge.model.PledgeRule;
import com.crowdfunding.backend.features.pledge.model.PledgeValidation;
import com.crowdfunding.backend.features.pledge.repository.PledgeRepository;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PledgeService {

    private final PledgeRepository pledgeRepository;
    private final WalletService walletService;
    private final CampaignGateway campaignGateway;

    public PledgeService(PledgeRepository pledgeRepository, WalletService walletService,
                         CampaignGateway campaignGateway) {
        this.pledgeRepository = pledgeRepository;
        this.walletService = walletService;
        this.campaignGateway = campaignGateway;
    }

    /** S1: the regions the tier ships to, with the shipping cost. */
    @Transactional(readOnly = true)
    public List<ShippingOptionResponse> getShippingOptions(int campaignId, int tierNo) {
        if (!pledgeRepository.publicTierExists(campaignId, tierNo)) {
            throw new NotFoundException("TIER_NOT_FOUND", "Reward tier not found");
        }
        return pledgeRepository.findShippingOptions(campaignId, tierNo).stream()
                .map(o -> new ShippingOptionResponse(o.regionId(), o.regionName(), o.shippingCost()))
                .toList();
    }

    /** RF1: the member behind a referral link. */
    @Transactional(readOnly = true)
    public ReferrerResponse getReferrer(int backerId, int referrerId, Integer campaignId) {
        return pledgeRepository.findReferrer(backerId, referrerId, campaignId)
                .map(r -> new ReferrerResponse(r.referrerId(), r.referrerName()))
                .orElseThrow(() -> new NotFoundException("REFERRER_NOT_FOUND", "This referral link is not valid"));
    }

    /**
     * S2 and S3 without saving anything, for the checklist on the pledge page.
     * It takes no locks, so a pledge that passes here can still be refused.
     */
    @Transactional(readOnly = true)
    public PledgeCheckResponse checkPledge(int backerId, PledgeCheckRequest request) {
        PledgeValidation validation = validate(backerId, request.campaignId(), request.tierNo(),
                request.regionId(), request.amount());

        List<PledgeCheckResponse.Check> checks = Arrays.stream(PledgeRule.values())
                .map(rule -> toCheck(rule, rule.passes(validation)))
                .toList();
        return new PledgeCheckResponse(checks.stream().allMatch(PledgeCheckResponse.Check::passed), checks);
    }

    /** P2: validates, records and pays for the pledge in one transaction. */
    @Transactional
    public PledgeConfirmationResponse confirmPledge(int backerId, PledgeRequest request) {
        int campaignId = request.campaignId();
        int tierNo = request.tierNo();
        BigDecimal amount = request.amount();

        pledgeRepository.lockCampaignForPledge(campaignId);
        pledgeRepository.lockTier(campaignId, tierNo);
        pledgeRepository.lockAddress(backerId);
        PledgeValidation validation = validate(backerId, campaignId, tierNo, request.regionId(), amount);
        for (PledgeRule rule : PledgeRule.values()) {
            if (!rule.passes(validation)) {
                throw ruleBroken(rule);
            }
        }

        try {
            pledgeRepository.insertPledge(backerId, campaignId, tierNo, request.regionId(), amount);
        } catch (DuplicateKeyException ex) {
            // The same backer pledged to another tier of this campaign at the same time.
            throw ruleBroken(PledgeRule.ALREADY_PLEDGED);
        }
        if (request.referrerId() != null) {
            pledgeRepository.findReferrer(backerId, request.referrerId(), campaignId)
                    .ifPresent(r -> pledgeRepository.insertReferral(backerId, campaignId, r.referrerId()));
        }
        walletService.hold(backerId, amount);
        campaignGateway.unlockStretchGoals(campaignId);

        CampaignTotals totals = pledgeRepository.findTotals(campaignId);
        return new PledgeConfirmationResponse(
                getPledge(backerId, campaignId),
                totals.currentAmount(), totals.backerCount(), totals.progressPct(),
                pledgeRepository.findRemainingQuantity(campaignId, tierNo),
                pledgeRepository.findUnlockedGoals(campaignId).stream()
                        .map(g -> new PledgeConfirmationResponse.StretchGoal(
                                g.goalNo(), g.description(), g.targetAmount(), g.unlockedAt()))
                        .toList());
    }

    @Transactional(readOnly = true)
    public List<PledgeResponse> getPledges(int backerId) {
        Map<Integer, List<PledgeDownload>> downloads = pledgeRepository.findDownloads(backerId, null).stream()
                .collect(Collectors.groupingBy(PledgeDownload::campaignId));
        return pledgeRepository.findByBacker(backerId).stream()
                .map(p -> toResponse(p, downloads.getOrDefault(p.campaignId(), List.of())))
                .toList();
    }

    @Transactional(readOnly = true)
    public PledgeResponse getPledge(int backerId, int campaignId) {
        return pledgeRepository.findOne(backerId, campaignId)
                .map(p -> toResponse(p, pledgeRepository.findDownloads(backerId, campaignId)))
                .orElseThrow(() -> new NotFoundException("PLEDGE_NOT_FOUND", "You have not backed this campaign"));
    }

    private PledgeValidation validate(int backerId, int campaignId, int tierNo, int regionId, BigDecimal amount) {
        if (!pledgeRepository.isActiveBacker(backerId)) {
            throw new ForbiddenException("ACCOUNT_NOT_ACTIVE", "Your account is not active");
        }
        return pledgeRepository.validate(backerId, campaignId, tierNo, regionId, amount)
                .orElseThrow(() -> new NotFoundException(
                        "PLEDGE_TARGET_NOT_FOUND", "Campaign, reward tier or region not found"));
    }

    private static BusinessRuleException ruleBroken(PledgeRule rule) {
        return new BusinessRuleException(rule.name(), rule.message());
    }

    private static PledgeResponse toResponse(Pledge p, List<PledgeDownload> downloads) {
        return new PledgeResponse(p.campaignId(), p.campaignTitle(), p.campaignStatus(), p.deadline(),
                p.tierNo(), p.tierTitle(), p.regionId(), p.regionName(), p.amount(), p.pledgeDate(),
                p.status(), p.referrerName(),
                downloads.stream().map(d -> new PledgeResponse.Download(d.name(), d.link())).toList());
    }

    private static PledgeCheckResponse.Check toCheck(PledgeRule rule, boolean passed) {
        return new PledgeCheckResponse.Check(rule.name(), passed, passed ? null : rule.message());
    }
}
