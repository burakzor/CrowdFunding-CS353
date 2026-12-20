package com.crowdfunding.backend.features.pledge.model;

/** The row of S3. Every value must be true for the pledge to be accepted. */
public record PledgeValidation(
        boolean campaignIsLive,
        boolean tierShipsToRegion,
        boolean hasAddressIfPhysical,
        boolean amountCoversMinPlusShipping,
        boolean tierNotSoldOut,
        boolean notOwnerOrTeam,
        boolean noExistingPledge,
        boolean enoughBalance) {
}
