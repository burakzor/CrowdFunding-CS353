package com.crowdfunding.backend.features.pledge.model;

/** A digital item of a collected pledge. */
public record PledgeDownload(int campaignId, String name, String link) {
}
