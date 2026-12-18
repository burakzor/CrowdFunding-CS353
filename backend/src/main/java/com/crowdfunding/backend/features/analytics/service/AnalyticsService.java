package com.crowdfunding.backend.features.analytics.service;

import com.crowdfunding.backend.common.exception.ForbiddenException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.config.PlatformProperties;
import com.crowdfunding.backend.features.analytics.dto.response.CampaignAnalyticsResponse;
import com.crowdfunding.backend.features.analytics.dto.response.CreatorRecordResponse;
import com.crowdfunding.backend.features.analytics.dto.response.ReferralAnalyticsResponse;
import com.crowdfunding.backend.features.analytics.model.CampaignSummary;
import com.crowdfunding.backend.features.analytics.model.CreatorRecord;
import com.crowdfunding.backend.features.analytics.model.ReferralTotal;
import com.crowdfunding.backend.features.analytics.repository.AnalyticsRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AnalyticsService {

    private final AnalyticsRepository analyticsRepository;
    private final PlatformProperties platformProperties;

    public AnalyticsService(AnalyticsRepository analyticsRepository, PlatformProperties platformProperties) {
        this.analyticsRepository = analyticsRepository;
        this.platformProperties = platformProperties;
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
        return new CreatorRecordResponse(r.creatorId(), r.creatorName(), r.shipments(), r.lateShipments(),
                r.lateRate(), r.confirmedReports(), r.reliability());
    }
}
