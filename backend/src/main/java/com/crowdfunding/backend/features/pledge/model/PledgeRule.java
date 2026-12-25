package com.crowdfunding.backend.features.pledge.model;

import java.util.function.Predicate;

/** The checks of S3, in the order they are reported. The name is the error code the frontend receives. */
public enum PledgeRule {
    CAMPAIGN_NOT_LIVE(PledgeValidation::campaignIsLive, "Funding has ended or has not started"),
    TIER_NOT_SHIPPED(PledgeValidation::tierShipsToRegion, "Choose a supported region that matches your shipping address"),
    SHIPPING_ADDRESS_REQUIRED(PledgeValidation::hasAddressIfPhysical,
            "Add a shipping address to your profile to back a physical reward"),
    AMOUNT_TOO_LOW(PledgeValidation::amountCoversMinPlusShipping,
            "The amount does not cover the minimum pledge plus shipping"),
    TIER_SOLD_OUT(PledgeValidation::tierNotSoldOut, "This reward is sold out"),
    OWN_CAMPAIGN(PledgeValidation::notOwnerOrTeam, "You can't back your own campaign"),
    ALREADY_PLEDGED(PledgeValidation::noExistingPledge, "You have already backed this campaign"),
    INSUFFICIENT_BALANCE(PledgeValidation::enoughBalance, "Your wallet balance does not cover this pledge");

    private final Predicate<PledgeValidation> check;
    private final String message;

    PledgeRule(Predicate<PledgeValidation> check, String message) {
        this.check = check;
        this.message = message;
    }

    public boolean passes(PledgeValidation validation) {
        return check.test(validation);
    }

    public String message() {
        return message;
    }
}
