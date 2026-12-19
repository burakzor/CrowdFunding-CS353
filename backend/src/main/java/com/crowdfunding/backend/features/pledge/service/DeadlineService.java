package com.crowdfunding.backend.features.pledge.service;

import com.crowdfunding.backend.config.PlatformProperties;
import com.crowdfunding.backend.features.pledge.repository.PledgeRepository;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeadlineService {

    private final PledgeRepository pledgeRepository;
    private final PledgeReleaseService pledgeReleaseService;
    private final WalletService walletService;
    private final CampaignGateway campaignGateway;
    private final PlatformProperties platformProperties;

    public DeadlineService(PledgeRepository pledgeRepository, PledgeReleaseService pledgeReleaseService,
                           WalletService walletService, CampaignGateway campaignGateway,
                           PlatformProperties platformProperties) {
        this.pledgeRepository = pledgeRepository;
        this.pledgeReleaseService = pledgeReleaseService;
        this.walletService = walletService;
        this.campaignGateway = campaignGateway;
        this.platformProperties = platformProperties;
    }

    @Transactional(readOnly = true)
    public List<Integer> findOverdueCampaigns() {
        return pledgeRepository.findOverdueCampaignIds();
    }

    /**
     * DL3 or DL4 for one campaign. The outcome is decided after the lock: a pledge
     * that started just before the deadline may commit while the job is running.
     */
    @Transactional
    public void settle(int campaignId) {
        if (!pledgeRepository.lockOverdueCampaign(campaignId)) {
            return; // Another run already handled it.
        }
        if (pledgeRepository.reachedGoal(campaignId)) {
            collect(campaignId);
        } else {
            campaignGateway.markFailed(campaignId);
            pledgeReleaseService.releasePledges(campaignId);
        }
    }

    // DL3. The steps look for HELD pledges and CONFIRMED referrals, so those change last.
    private void collect(int campaignId) {
        campaignGateway.markSuccessful(campaignId);
        pledgeRepository.insertPayout(campaignId, platformProperties.platformFeeRate());
        walletService.captureHolds(campaignId);
        walletService.payCreator(campaignId);
        walletService.creditReferrers(campaignId, platformProperties.referralRate());
        pledgeRepository.markReferralsCredited(campaignId);
        pledgeRepository.markCaptured(campaignId);
    }
}
