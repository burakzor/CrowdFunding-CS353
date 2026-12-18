package com.crowdfunding.backend.features.campaign.dto;

import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public final class CampaignData {
    private CampaignData() {}

    public record Campaign(int campaignId, int creatorId, int categoryId, String title, String description,
            BigDecimal fundingGoal, String status, OffsetDateTime deadline, BigDecimal currentAmount,
            long backerCount, int progressPct, Integer daysLeft, String category, String parentCategory,
            String creatorName, String bio, long campaignCount, String rejectionReason) {}
    public record Access(int owner, String status, boolean manager, boolean team) {}
    public record Draft(@NotBlank @Size(max = 120) String title, @NotBlank String description,
            @Positive int categoryId, @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal fundingGoal,
            @NotNull @Future OffsetDateTime deadline) {}
    public record Review(@NotNull Boolean approve, String reason) {}
    public record Invite(int campaignId, int memberId, String role, String status) {}
    public record Goal(int goalNo, String description, BigDecimal targetAmount, OffsetDateTime unlockedAt, String state, BigDecimal amountToGo) {}
    public record GoalRequest(@NotBlank String description,
            @NotNull @Positive @Digits(integer = 10, fraction = 2) BigDecimal targetAmount) {}

    public record Team(int userId, String fullName, String role, OffsetDateTime joinedDate) {}
    public record Eligibility(boolean campaignIsLive, boolean notOwnerOrTeam) {}
    public record Filter(String q, Integer categoryId, Integer minProgress, Integer maxProgress,
            Integer daysLeft, String sort, int page, int size) {}
}
