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
 *
 * Change the campaign status first, in the same transaction: that locks the
 * campaign, so no new pledge can slip in. Both methods return how many pledges
 * were released.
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

    /** For suspension: also notifies the backers. */
    @Transactional(propagation = Propagation.MANDATORY)
    public int releasePledges(int campaignId, NotificationType type, String backerMessage) {
        // Only backers with HELD pledges are notified, so this comes before the release.
        notificationService.notifyBackers(campaignId, type, backerMessage);
        return releasePledges(campaignId);
    }

    /** DL4 steps 2 and 5. Sends nothing: for a failed campaign, changeStatus has already notified the backers. */
    @Transactional(propagation = Propagation.MANDATORY)
    public int releasePledges(int campaignId) {
        // The wallet step looks for HELD pledges, so the status changes last.
        walletService.releaseHolds(campaignId);
        return pledgeRepository.markRefunded(campaignId);
    }
}
