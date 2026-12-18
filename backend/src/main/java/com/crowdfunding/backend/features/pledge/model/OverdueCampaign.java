package com.crowdfunding.backend.features.pledge.model;

/** A live campaign past its deadline. funded: its held pledges reach the goal. */
public record OverdueCampaign(int campaignId, String title, boolean funded) {
}
