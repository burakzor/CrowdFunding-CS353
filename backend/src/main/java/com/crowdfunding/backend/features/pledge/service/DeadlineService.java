package com.crowdfunding.backend.features.pledge.service;

import com.crowdfunding.backend.config.PlatformProperties;
import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.features.pledge.model.OverdueCampaign;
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
    private final NotificationService notificationService;
    private final CampaignGateway campaignGateway;
    private final PlatformProperties platformProperties;

    public DeadlineService(PledgeRepository pledgeRepository, PledgeReleaseService pledgeReleaseService,
                           WalletService walletService, NotificationService notificationService,
                           CampaignGateway campaignGateway, PlatformProperties platformProperties) {
        this.pledgeRepository = pledgeRepository;
        this.pledgeReleaseService = pledgeReleaseService;
        this.walletService = walletService;
        this.notificationService = notificationService;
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
        OverdueCampaign campaign = pledgeRepository.findOutcome(campaignId);
        if (campaign.funded()) {
            collect(campaign);
        } else {
            release(campaign);
        }
    }

    // DL3. The steps look for HELD pledges and CONFIRMED referrals, so those change last.
    private void collect(OverdueCampaign campaign) {
        int campaignId = campaign.campaignId();
        campaignGateway.markSuccessful(campaignId);
        pledgeRepository.insertPayout(campaignId, platformProperties.platformFeeRate());
        walletService.captureHolds(campaignId);
        walletService.payCreator(campaignId);
        walletService.creditReferrers(campaignId, platformProperties.referralRate());
        notificationService.notifyBackers(campaignId, NotificationType.CAMPAIGN_FUNDED,
                campaign.title() + " reached its goal. Your pledge was collected.");
        notificationService.notifyTeam(campaignId, NotificationType.CAMPAIGN_FUNDED,
                campaign.title() + " reached its goal. The payout was sent to the creator.");
        pledgeRepository.markReferralsCredited(campaignId);
        pledgeRepository.markCaptured(campaignId);
    }

    // DL4.
    private void release(OverdueCampaign campaign) {
        int campaignId = campaign.campaignId();
        campaignGateway.markFailed(campaignId);
        pledgeReleaseService.releasePledges(campaignId, NotificationType.CAMPAIGN_FAILED,
                campaign.title() + " did not reach its goal. Your pledge was released.");
        notificationService.notifyTeam(campaignId, NotificationType.CAMPAIGN_FAILED,
                campaign.title() + " did not reach its goal. All pledges were released.");
    }
}
