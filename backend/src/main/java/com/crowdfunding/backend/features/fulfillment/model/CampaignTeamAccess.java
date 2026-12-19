package com.crowdfunding.backend.features.fulfillment.model;

/** onTeam: the user owns the campaign or is in its team. */
public record CampaignTeamAccess(boolean onTeam, String status) {
}
