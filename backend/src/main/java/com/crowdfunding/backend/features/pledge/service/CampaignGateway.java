package com.crowdfunding.backend.features.pledge.service;

import com.crowdfunding.backend.features.campaign.service.CampaignService;
import org.springframework.stereotype.Component;

/** The only place where the pledge feature changes campaign tables, always through the campaign service. */
@Component
public class CampaignGateway {

    private final CampaignService campaignService;

    public CampaignGateway(CampaignService campaignService) {
        this.campaignService = campaignService;
    }

    /**
     * DL3 steps 1, 6 and 7: LIVE -> SUCCESSFUL. Throws if the campaign is not LIVE.
     * Also notifies the team and the backers, so call it while the pledges are still HELD.
     */
    public void markSuccessful(int campaignId) {
        campaignService.changeStatus(campaignId, "SUCCESSFUL");
    }

    /** DL4 steps 1, 3 and 4: LIVE -> FAILED. The same conditions apply. */
    public void markFailed(int campaignId) {
        campaignService.changeStatus(campaignId, "FAILED");
    }

    /** P2 step 4. */
    public void unlockStretchGoals(int campaignId) {
        campaignService.unlockStretchGoals(campaignId);
    }
}
