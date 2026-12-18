package com.crowdfunding.backend.features.pledge.service;

import com.crowdfunding.backend.features.notification.model.NotificationType;
import com.crowdfunding.backend.features.notification.service.NotificationService;
import com.crowdfunding.backend.features.pledge.repository.PledgeRepository;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/**
 * Gives the held money of a campaign back. Shared by deadline processing and
 * campaign suspension. It must not depend on the campaign feature, which calls
 * it: that would be a circular dependency.
 */
@Service
public class PledgeReleaseService {

    private final PledgeRepository pledgeRepository;
    private final WalletService walletService;
    private final NotificationService notificationService;

    public PledgeReleaseService(PledgeRepository pledgeRepository, WalletService walletService,
                                NotificationService notificationService) {
        this.pledgeRepository = pledgeRepository;
        this.walletService = walletService;
        this.notificationService = notificationService;
    }

    /**
     * DL4 steps 2, 3 and 5. Change the campaign status first, in the same
     * transaction: that locks the campaign, so no new pledge can slip in.
     * Returns how many pledges were released.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public int releasePledges(int campaignId, NotificationType type, String backerMessage) {
        // The wallet and notification steps look for HELD pledges, so the status changes last.
        walletService.releaseHolds(campaignId);
        notificationService.notifyBackers(campaignId, type, backerMessage);
        return pledgeRepository.markRefunded(campaignId);
    }
}
