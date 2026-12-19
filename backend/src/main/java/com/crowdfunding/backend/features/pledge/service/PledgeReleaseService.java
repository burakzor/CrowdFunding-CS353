package com.crowdfunding.backend.features.pledge.service;

import com.crowdfunding.backend.features.pledge.repository.PledgeRepository;
import com.crowdfunding.backend.features.wallet.service.WalletService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

/** Gives the held money of a campaign back. Shared by deadline processing and campaign suspension. */
@Service
public class PledgeReleaseService {

    private final PledgeRepository pledgeRepository;
    private final WalletService walletService;

    public PledgeReleaseService(PledgeRepository pledgeRepository, WalletService walletService) {
        this.pledgeRepository = pledgeRepository;
        this.walletService = walletService;
    }

    /**
     * DL4 steps 2 and 5. Call CampaignService.changeStatus first, in the same
     * transaction: it locks the campaign, so no new pledge can slip in, and it
     * notifies the backers, which only works while their pledges are HELD.
     * Returns how many pledges were released.
     */
    @Transactional(propagation = Propagation.MANDATORY)
    public int releasePledges(int campaignId) {
        // The wallet step looks for HELD pledges, so the status changes last.
        walletService.releaseHolds(campaignId);
        return pledgeRepository.markRefunded(campaignId);
    }
}
