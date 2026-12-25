package com.crowdfunding.backend.features.analytics.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.config.PlatformProperties;
import com.crowdfunding.backend.features.analytics.dto.response.CampaignAnalyticsResponse;
import com.crowdfunding.backend.features.analytics.dto.response.CategoryStatsResponse;
import com.crowdfunding.backend.features.analytics.dto.response.CreatorRecordResponse;
import com.crowdfunding.backend.features.analytics.dto.response.PlatformOverviewResponse;
import com.crowdfunding.backend.features.analytics.dto.response.ReferralAnalyticsResponse;
import com.crowdfunding.backend.features.analytics.dto.response.TopCreatorResponse;
import com.crowdfunding.backend.features.analytics.dto.response.TopReferrerResponse;
import com.crowdfunding.backend.features.analytics.model.CampaignSummary;
import com.crowdfunding.backend.features.analytics.model.CreatorRecord;
import com.crowdfunding.backend.features.analytics.model.PlatformTotals;
import com.crowdfunding.backend.features.analytics.model.ReferralTotal;
import com.crowdfunding.backend.features.analytics.repository.AnalyticsRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AnalyticsService {

    private static final int MAX_LIMIT = 100;

    private final AnalyticsRepository analyticsRepository;
    private final PlatformProperties platformProperties;

    public AnalyticsService(AnalyticsRepository analyticsRepository, PlatformProperties platformProperties) {
        this.analyticsRepository = analyticsRepository;
        this.platformProperties = platformProperties;
    }

    /** For admins. The deliveries are the creators' records added up, so both reports agree. */
    @Transactional(readOnly = true)
    public PlatformOverviewResponse getOverview() {
        PlatformTotals totals = analyticsRepository.findPlatformTotals();
        List<CreatorRecord> creators = analyticsRepository.findCreatorRecords(null);
        int deliveries = creators.stream().mapToInt(CreatorRecord::deliveries).sum();
        int late = creators.stream().mapToInt(CreatorRecord::lateDeliveries).sum();
        BigDecimal lateRate = deliveries == 0 ? null
                : BigDecimal.valueOf(100L * late).divide(BigDecimal.valueOf(deliveries), 1, RoundingMode.HALF_UP);
        return new PlatformOverviewResponse(totals.endedCampaigns(), totals.successfulCampaigns(),
                totals.successRate(), totals.pledgeCount(), totals.averagePledge(), deliveries, late, lateRate);
    }

    @Transactional(readOnly = true)
    public List<CategoryStatsResponse> getCategoryStats(LocalDate from, LocalDate to) {
        requireValidRange(from, to);
        return analyticsRepository.findCategoryStats(from, to).stream()
                .map(c -> new CategoryStatsResponse(c.categoryId(), c.categoryName(), c.parentName(),
                        c.endedCampaigns(), c.successfulCampaigns(), c.successRate(),
                        c.pledgeCount(), c.averagePledge()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TopCreatorResponse> getTopCreators(LocalDate from, LocalDate to, int limit) {
        requireValidRange(from, to);
        requireValidLimit(limit);
        return analyticsRepository.findTopCreators(from, to, limit).stream()
                .map(c -> new TopCreatorResponse(c.creatorId(), c.creatorName(), c.fundedCampaigns(),
                        c.backerCount(), c.raised()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TopReferrerResponse> getTopReferrers(LocalDate from, LocalDate to, int limit) {
        requireValidRange(from, to);
        requireValidLimit(limit);
        return analyticsRepository.findTopReferrers(from, to, limit, platformProperties.referralRate()).stream()
                .map(r -> new TopReferrerResponse(r.referrerId(), r.referrerName(), r.referredPledges(),
                        r.referredAmount(), r.earnedCredit()))
                .toList();
    }

    /** For admins: every creator, the least reliable first. */
    @Transactional(readOnly = true)
    public List<CreatorRecordResponse> getCreatorRecords() {
        return analyticsRepository.findCreatorRecords(null).stream()
                .map(AnalyticsService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CreatorRecordResponse getCreatorRecord(int creatorId) {
        return analyticsRepository.findCreatorRecords(creatorId).stream()
                .findFirst()
                .map(AnalyticsService::toResponse)
                .orElseThrow(() -> new NotFoundException("CREATOR_NOT_FOUND", "Creator not found"));
    }

    /** For the campaign owner. */
    @Transactional(readOnly = true)
    public CampaignAnalyticsResponse getCampaignAnalytics(int userId, int campaignId) {
        CampaignSummary s = analyticsRepository.findCampaignSummary(campaignId)
                .orElseThrow(() -> new NotFoundException("CAMPAIGN_NOT_FOUND", "Campaign not found"));
        if (s.creatorId() != userId) {
            throw new ForbiddenException("NOT_CAMPAIGN_OWNER", "Only the campaign owner can see its analytics");
        }
        CampaignAnalyticsResponse.Payout payout = s.payoutGross() == null ? null
                : new CampaignAnalyticsResponse.Payout(
                        s.payoutGross(), s.platformFee(), s.payoutNet(), s.payoutDate());
        return new CampaignAnalyticsResponse(s.campaignId(), s.title(), s.status(), s.fundingGoal(),
                s.currentAmount(), s.progressPct(), s.backerCount(), s.averagePledge(),
                s.referredPledges(), s.referredAmount(), payout,
                analyticsRepository.findTierTotals(campaignId).stream()
                        .map(t -> new CampaignAnalyticsResponse.Tier(
                                t.tierNo(), t.title(), t.backerCount(), t.amount()))
                        .toList(),
                analyticsRepository.findDailyTotals(campaignId).stream()
                        .map(d -> new CampaignAnalyticsResponse.Day(d.day(), d.pledgeCount(), d.amount()))
                        .toList());
    }

    /** What the member's own referral links brought. */
    @Transactional(readOnly = true)
    public ReferralAnalyticsResponse getReferralAnalytics(int memberId) {
        List<ReferralTotal> totals =
                analyticsRepository.findReferralTotals(memberId, platformProperties.referralRate());
        return new ReferralAnalyticsResponse(
                totals.stream().mapToInt(ReferralTotal::referredPledges).sum(),
                totals.stream().map(ReferralTotal::earnedCredit).reduce(BigDecimal.ZERO, BigDecimal::add),
                totals.stream().map(ReferralTotal::pendingCredit).reduce(BigDecimal.ZERO, BigDecimal::add),
                totals.stream()
                        .map(t -> new ReferralAnalyticsResponse.Campaign(t.campaignId(), t.campaignTitle(),
                                t.campaignStatus(), t.referredPledges(), t.referredAmount(),
                                t.earnedCredit(), t.pendingCredit()))
                        .toList());
    }

    private static CreatorRecordResponse toResponse(CreatorRecord r) {
        return new CreatorRecordResponse(r.creatorId(), r.creatorName(), r.endedCampaigns(),
                r.successfulCampaigns(), r.successRate(), r.deliveries(), r.lateDeliveries(), r.lateRate(), r.confirmedReports(), r.reliability());
    }

    private static void requireValidRange(LocalDate from, LocalDate to) {
        if (from != null && to != null && from.isAfter(to)) {
            throw new BadRequestException("INVALID_DATE_RANGE", "from cannot be after to");
        }
    }

    private static void requireValidLimit(int limit) {
        if (limit < 1 || limit > MAX_LIMIT) {
            throw new BadRequestException("INVALID_LIMIT", "limit must be between 1 and " + MAX_LIMIT);
        }
    }
}
