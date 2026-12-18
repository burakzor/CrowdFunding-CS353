package com.crowdfunding.backend.features.pledge.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * The only place where the pledge feature changes campaign tables. Only
 * features/campaign may write them, and its service is not merged yet.
 *
 * TODO after the merge: replace each body with a call to the campaign service
 * (changeStatus, unlockStretchGoals). Nothing else in this feature changes.
 */
@Component
public class CampaignGateway {

    private static final Logger log = LoggerFactory.getLogger(CampaignGateway.class);

    /** DL3 step 1: LIVE -> SUCCESSFUL. Must throw if the campaign is not LIVE. */
    public void markSuccessful(int campaignId) {
        throw notConnected();
    }

    /** DL4 step 1: LIVE -> FAILED. Must throw if the campaign is not LIVE. */
    public void markFailed(int campaignId) {
        throw notConnected();
    }

    /**
     * P2 step 4. Skipping it loses nothing: the next pledge after the merge
     * unlocks every goal that has been reached.
     */
    public void unlockStretchGoals(int campaignId) {
        log.warn("Stretch goals of campaign {} were not checked: the campaign feature is not connected", campaignId);
    }

    // Rolls the whole settlement back, so no money moves until the status can change too.
    private static IllegalStateException notConnected() {
        return new IllegalStateException("The campaign feature is not connected");
    }
}
