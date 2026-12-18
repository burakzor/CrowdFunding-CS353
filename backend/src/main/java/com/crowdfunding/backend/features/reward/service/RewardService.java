package com.crowdfunding.backend.features.reward.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.features.reward.dto.request.ItemRequest;
import com.crowdfunding.backend.features.reward.dto.request.TierRequest;
import com.crowdfunding.backend.features.reward.dto.response.DestinationResponse;
import com.crowdfunding.backend.features.reward.dto.response.ItemResponse;
import com.crowdfunding.backend.features.reward.dto.response.RegionResponse;
import com.crowdfunding.backend.features.reward.dto.response.TierResponse;
import com.crowdfunding.backend.features.reward.repository.RewardRepository;
import com.crowdfunding.backend.security.AuthUser;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RewardService {
    private final RewardRepository rewardRepository;
    private final CampaignService campaignService;

    public RewardService(RewardRepository rewardRepository, CampaignService campaignService) {
        this.rewardRepository = rewardRepository;
        this.campaignService = campaignService;
    }

    @Transactional(readOnly = true)
    public List<RegionResponse> regions() {
        return rewardRepository.regions();
    }

    @Transactional(readOnly = true)
    public List<TierResponse> tiers(int campaignId, AuthUser user, Integer regionId) {
        campaignService.readable(campaignId, user);
        return rewardRepository.tiers(campaignId, regionId == null ? 0 : regionId);
    }

    @Transactional(readOnly = true)
    public List<ItemResponse> items(int campaignId, AuthUser user) {
        campaignService.readable(campaignId, user);
        return rewardRepository.items(campaignId);
    }

    @Transactional
    public int addItem(int campaignId, int userId, ItemRequest item) {
        campaignService.requireEditor(campaignId, userId);
        String link = blankToNull(item.link());
        boolean digital = item.weight() == null && link != null && item.shipping().isEmpty();
        boolean physical = item.weight() != null && link == null && !item.shipping().isEmpty();
        if (!digital && !physical) {
            throw new BadRequestException("INVALID_REWARD_ITEM",
                    "Supply a digital link or physical weight and shipping options");
        }
        ItemRequest normalized = new ItemRequest(item.name(), blankToNull(item.description()),
                item.weight(), link, item.shipping());
        try {
            return rewardRepository.addItem(campaignId, normalized);
        } catch (DuplicateKeyException ex) {
            throw new ConflictException("DUPLICATE_SHIPPING_REGION", "Specify each shipping region once");
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("INVALID_SHIPPING_REGION", "Check shipping regions and costs");
        }
    }

    @Transactional
    public int save(int campaignId, int userId, Integer tierNo, TierRequest tier) {
        campaignService.requireEditor(campaignId, userId);
        try {
            return rewardRepository.save(campaignId, tierNo, tier);
        } catch (DuplicateKeyException ex) {
            throw new ConflictException("DUPLICATE_TIER_ITEM", "Specify each tier item once");
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("INVALID_TIER_ITEM", "All tier items must belong to this campaign");
        }
    }

    @Transactional
    public void delete(int campaignId, int userId, int tierNo) {
        campaignService.requireEditor(campaignId, userId);
        rewardRepository.delete(campaignId, tierNo);
    }

    @Transactional(readOnly = true)
    public List<DestinationResponse> destinations(int campaignId, AuthUser user, int tierNo) {
        campaignService.readable(campaignId, user);
        return rewardRepository.destinations(campaignId, tierNo);
    }

    private static String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
