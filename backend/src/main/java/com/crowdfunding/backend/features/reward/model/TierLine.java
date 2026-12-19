package com.crowdfunding.backend.features.reward.model;

import com.crowdfunding.backend.features.reward.dto.response.TierItemResponse;

public record TierLine(int tierNo, TierItemResponse line) {}
