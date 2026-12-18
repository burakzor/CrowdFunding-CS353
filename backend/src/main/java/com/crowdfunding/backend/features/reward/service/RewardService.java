package com.crowdfunding.backend.features.reward.service;

import com.crowdfunding.backend.common.exception.BadRequestException;
import com.crowdfunding.backend.features.campaign.service.CampaignService;
import com.crowdfunding.backend.features.reward.dto.RewardData.*;
import com.crowdfunding.backend.features.reward.repository.RewardRepository;
import com.crowdfunding.backend.security.AuthUser;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RewardService {
    private final RewardRepository repo;
    private final CampaignService campaigns;

    public RewardService(RewardRepository repo, CampaignService campaigns) {
        this.repo = repo;
        this.campaigns = campaigns;
    }

    public List<Region> regions() {
        return repo.regions();
    }

    @Transactional(readOnly = true)
    public List<Tier> tiers(int id, AuthUser user, Integer regionId) {
        campaigns.readable(id, user);
        return repo.tiers(id, regionId == null?0:regionId);
    }

    @Transactional(readOnly = true)
    public List<Item> items(int id, AuthUser user) {
        campaigns.readable(id, user);
        return repo.items(id);
    }

    @Transactional
    public int addItem(int id, int uid, ItemRequest item) {
        campaigns.requireEditor(id, uid);
        boolean digital = item.weight() == null && item.link() != null && !item.link().isBlank()
                 && item.shipping().isEmpty();
        boolean physical = item.weight() != null && item.link() == null && !item.shipping().isEmpty();
        if (!digital && !physical)
            throw new BadRequestException("Supply a digital link or physical weight and shipping options");
        return repo.addItem(id, item);
    }

    @Transactional
    public int save(int id, int uid, Integer no, TierRequest tier) {
        campaigns.requireEditor(id, uid);
        return repo.save(id, no, tier);
    }

    @Transactional
    public void delete(int id, int uid, int no) {
        campaigns.requireEditor(id, uid);
        repo.delete(id, no);
    }

    public List<Destination> destinations(int id, int no, AuthUser user) {
        campaigns.readable(id, user);
        return repo.destinations(id, no);
    }
}
