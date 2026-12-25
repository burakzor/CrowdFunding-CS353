package com.crowdfunding.backend.features.reward.repository;

import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.reward.dto.request.ItemRequest;
import com.crowdfunding.backend.features.reward.dto.request.ShippingRequest;
import com.crowdfunding.backend.features.reward.dto.request.TierItemRequest;
import com.crowdfunding.backend.features.reward.dto.request.TierRequest;
import com.crowdfunding.backend.features.reward.dto.response.DestinationResponse;
import com.crowdfunding.backend.features.reward.dto.response.ItemResponse;
import com.crowdfunding.backend.features.reward.dto.response.RegionResponse;
import com.crowdfunding.backend.features.reward.dto.response.ShippingResponse;
import com.crowdfunding.backend.features.reward.dto.response.TierItemResponse;
import com.crowdfunding.backend.features.reward.dto.response.TierResponse;
import com.crowdfunding.backend.features.reward.model.ShipmentOption;
import com.crowdfunding.backend.features.reward.model.TierLine;
import java.sql.Types;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class RewardRepository {
    private static final RowMapper<TierResponse> TIER_MAPPER = (rs, rowNum) -> new TierResponse(
            rs.getInt("tier_no"), rs.getString("title"), rs.getString("description"),
            rs.getBigDecimal("min_amount"), rs.getObject("quantity_limit", Integer.class),
            rs.getObject("remaining_quantity", Integer.class), new ArrayList<>(),
            rs.getLong("backer_count"), rs.getBoolean("ships_to_region"), rs.getBigDecimal("shipping_cost"),
            rs.getObject("estimated_delivery", LocalDate.class));
    private static final RowMapper<ItemResponse> ITEM_MAPPER = (rs, rowNum) -> new ItemResponse(
            rs.getInt("item_id"), rs.getString("name"), rs.getString("description"),
            rs.getBigDecimal("weight"), rs.getString("link"), new ArrayList<>());
    private static final RowMapper<RegionResponse> REGION_MAPPER = (rs, rowNum) ->
            new RegionResponse(rs.getInt("region_id"), rs.getString("region_name"));
    private static final RowMapper<TierLine> LINE_MAPPER = (rs, rowNum) -> new TierLine(
            rs.getInt("tier_no"), new TierItemResponse(rs.getInt("item_id"), rs.getInt("quantity"),
                    rs.getString("name"), rs.getString("description"), rs.getString("item_type")));
    private static final RowMapper<ShipmentOption> SHIPPING_MAPPER = (rs, rowNum) -> new ShipmentOption(
            rs.getInt("item_id"), new ShippingResponse(rs.getInt("region_id"), rs.getBigDecimal("cost"),
                    rs.getObject("estimated_delivery_date", LocalDate.class)));
    private static final RowMapper<DestinationResponse> DESTINATION_MAPPER = (rs, rowNum) ->
            new DestinationResponse(rs.getInt("region_id"), rs.getString("region_name"), rs.getBigDecimal("shipping_cost"));

    private final NamedParameterJdbcTemplate jdbc;

    public RewardRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public boolean regionExists(int regionId) {
        return Boolean.TRUE.equals(jdbc.queryForObject("""
                SELECT EXISTS (SELECT 1 FROM ShippingRegion WHERE region_id = :regionId)
                """, Map.of("regionId", regionId), Boolean.class));
    }

    public List<RegionResponse> regions() {
        return jdbc.query("""
                SELECT region_id, region_name FROM ShippingRegion ORDER BY region_name
                """, REGION_MAPPER);
    }

    // C6. Calculate shipping separately from pledges so backers cannot multiply item costs.
    public List<TierResponse> tiers(int campaignId, int regionId) {
        var tiers = jdbc.query("""
                SELECT t.tier_no, t.title, t.description, t.min_amount, t.quantity_limit,
                       CAST(t.quantity_limit - COUNT(p.backer_id) AS integer) AS remaining_quantity,
                       COUNT(p.backer_id) AS backer_count, sh.available AS ships_to_region,
                       CASE WHEN sh.available THEN sh.cost END AS shipping_cost,
                       CASE WHEN sh.available THEN sh.delivery END AS estimated_delivery
                FROM RewardTier t
                CROSS JOIN LATERAL (
                    SELECT COUNT(ph.item_id) = COUNT(s.item_id) AS available,
                           COALESCE(SUM(s.cost * i.quantity), 0) AS cost,
                           MAX(s.estimated_delivery_date) AS delivery
                    FROM Includes i
                    JOIN PhysicalItem ph USING (item_id)
                    LEFT JOIN Ships s ON s.item_id = ph.item_id AND s.region_id = :regionId
                    WHERE i.campaign_id = t.campaign_id AND i.tier_no = t.tier_no
                ) sh
                LEFT JOIN Pledge p ON p.campaign_id = t.campaign_id AND p.tier_no = t.tier_no
                                  AND p.status IN ('HELD', 'CAPTURED')
                WHERE t.campaign_id = :campaignId
                GROUP BY t.campaign_id, t.tier_no, sh.available, sh.cost, sh.delivery
                ORDER BY t.min_amount, t.tier_no
                """, Map.of("campaignId", campaignId, "regionId", regionId), TIER_MAPPER);

        // C5. Fetch all contents in one query.
        var contents = new HashMap<Integer, List<TierItemResponse>>();
        for (var tier : tiers) {
            contents.put(tier.tierNo(), tier.items());
        }
        var lines = jdbc.query("""
                SELECT i.tier_no, i.item_id, i.quantity, ri.name, ri.description,
                       CASE WHEN ph.item_id IS NULL THEN 'DIGITAL' ELSE 'PHYSICAL' END AS item_type
                FROM Includes i
                JOIN RewardItem ri USING (item_id)
                LEFT JOIN PhysicalItem ph USING (item_id)
                WHERE i.campaign_id = :campaignId
                ORDER BY i.tier_no, ri.name, i.item_id
                """, Map.of("campaignId", campaignId), LINE_MAPPER);
        for (TierLine row : lines) {
            var items = contents.get(row.tierNo());
            if (items != null) {
                items.add(row.line());
            }
        }
        return tiers;
    }

    public List<ItemResponse> items(int campaignId, boolean includeLinks) {
        var items = jdbc.query("""
                SELECT item_id, name, description, weight,
                       CASE WHEN :includeLinks THEN d.link END AS link
                FROM RewardItem
                LEFT JOIN PhysicalItem USING (item_id)
                LEFT JOIN DigitalItem d USING (item_id)
                WHERE campaign_id = :campaignId
                ORDER BY item_id
                """, Map.of("campaignId", campaignId, "includeLinks", includeLinks), ITEM_MAPPER);
        var options = new HashMap<Integer, List<ShippingResponse>>();
        for (var item : items) {
            options.put(item.itemId(), item.shipping());
        }
        var shipping = jdbc.query("""
                SELECT item_id, region_id, cost, estimated_delivery_date
                FROM Ships
                JOIN RewardItem USING (item_id)
                WHERE campaign_id = :campaignId
                ORDER BY item_id, region_id
                """, Map.of("campaignId", campaignId), SHIPPING_MAPPER);
        for (ShipmentOption row : shipping) {
            var destinations = options.get(row.itemId());
            if (destinations != null) {
                destinations.add(row.shipping());
            }
        }
        return items;
    }

    public int saveItem(int campaignId, Integer itemId, ItemRequest item) {
        var params = new MapSqlParameterSource()
                .addValue("campaignId", campaignId)
                .addValue("name", item.name())
                .addValue("description", item.description(), Types.VARCHAR);
        if (itemId == null) {
            itemId = jdbc.queryForObject("""
                    INSERT INTO RewardItem (campaign_id, name, description)
                    VALUES (:campaignId, :name, :description)
                    RETURNING item_id
                    """, params, Integer.class);
        } else {
            params.addValue("itemId", itemId);
            int updated = jdbc.update("""
                    UPDATE RewardItem
                    SET name = :name, description = :description
                    WHERE campaign_id = :campaignId AND item_id = :itemId
                    """, params);
            if (updated == 0) {
                throw itemNotFound();
            }
            // Keep the RewardItem key used by Includes. Removing PhysicalItem also removes Ships.
            jdbc.update("""
                    DELETE FROM PhysicalItem WHERE item_id = :itemId
                    """, params);
            jdbc.update("""
                    DELETE FROM DigitalItem WHERE item_id = :itemId
                    """, params);
        }
        if (item.weight() == null) {
            jdbc.update("""
                    INSERT INTO DigitalItem (item_id, link) VALUES (:itemId, :link)
                    """, Map.of("itemId", itemId, "link", item.link()));
        } else {
            jdbc.update("""
                    INSERT INTO PhysicalItem (item_id, weight) VALUES (:itemId, :weight)
                    """, Map.of("itemId", itemId, "weight", item.weight()));
            for (ShippingRequest option : item.shipping()) {
                jdbc.update("""
                        INSERT INTO Ships (item_id, region_id, cost, estimated_delivery_date)
                        VALUES (:itemId, :regionId, :cost, :delivery)
                        """, Map.of("itemId", itemId, "regionId", option.regionId(), "cost", option.cost(),
                                "delivery", option.estimatedDeliveryDate()));
            }
        }
        return itemId;
    }

    public void deleteItem(int campaignId, int itemId) {
        int deleted = jdbc.update("""
                DELETE FROM RewardItem
                WHERE campaign_id = :campaignId AND item_id = :itemId
                """, Map.of("campaignId", campaignId, "itemId", itemId));
        if (deleted == 0) {
            throw itemNotFound();
        }
    }

    private static NotFoundException itemNotFound() {
        return new NotFoundException("REWARD_ITEM_NOT_FOUND", "Reward item not found");
    }

    // S1. Check a saved tier, every tier using a changed item, or the full campaign at review.
    // A region qualifies only when every included item is digital or ships to that same region.
    public void requireDeliverableTiers(int campaignId, Integer tierNo, Integer itemId) {
        var params = new MapSqlParameterSource()
                .addValue("campaignId", campaignId)
                .addValue("tierNo", tierNo, Types.INTEGER)
                .addValue("itemId", itemId, Types.INTEGER);
        boolean invalid = jdbc.queryForObject("""
                WITH selected AS (
                    SELECT t.campaign_id, t.tier_no, t.min_amount
                    FROM RewardTier t
                    WHERE t.campaign_id = :campaignId
                      AND (:tierNo IS NULL OR t.tier_no = :tierNo)
                      AND (:itemId IS NULL OR EXISTS (
                          SELECT 1 FROM Includes i
                          WHERE i.campaign_id = t.campaign_id AND i.tier_no = t.tier_no
                            AND i.item_id = :itemId
                      ))
                ), destinations AS (
                    SELECT t.tier_no, t.min_amount + COALESCE(SUM(s.cost * i.quantity), 0) AS required_amount
                    FROM selected t
                    JOIN Includes i USING (campaign_id, tier_no)
                    CROSS JOIN ShippingRegion r
                    LEFT JOIN DigitalItem d ON d.item_id = i.item_id
                    LEFT JOIN Ships s ON s.item_id = i.item_id AND s.region_id = r.region_id
                    GROUP BY t.tier_no, t.min_amount, r.region_id
                    HAVING COUNT(*) = COUNT(d.item_id) + COUNT(s.item_id)
                )
                SELECT (:itemId IS NULL AND NOT EXISTS (SELECT 1 FROM selected))
                    OR EXISTS (
                        SELECT tier_no FROM selected
                        EXCEPT
                        SELECT tier_no FROM destinations
                        GROUP BY tier_no
                        HAVING MAX(required_amount) <= 9999999999.99
                    )
                """, params, Boolean.class);
        if (invalid) {
            throw new ConflictException("INVALID_REWARD_TIERS",
                    "Each tier needs a shared destination. Minimum pledge plus shipping "
                            + "must fit the pledge limit in every offered region");
        }
    }

    // Campaign deadlines are entered as whole UTC days, so the delivery must be on a later day.
    public void requireDeliveryAfterDeadline(int campaignId) {
        boolean tooEarly = jdbc.queryForObject("""
                SELECT EXISTS (
                    SELECT 1
                    FROM Campaign c
                    JOIN Includes i ON i.campaign_id = c.campaign_id
                    JOIN Ships s ON s.item_id = i.item_id
                    WHERE c.campaign_id = :campaignId
                      AND s.estimated_delivery_date <= CAST(c.deadline AT TIME ZONE 'UTC' AS date)
                )
                """, Map.of("campaignId", campaignId), Boolean.class);
        if (tooEarly) {
            throw new ConflictException("DELIVERY_BEFORE_DEADLINE",
                    "Every estimated delivery date must be after the campaign deadline");
        }
    }

    // The campaign row is locked in requireEditor before numbering tiers.
    public int save(int campaignId, Integer tierNo, TierRequest tier) {
        var params = new MapSqlParameterSource()
                .addValue("campaignId", campaignId)
                .addValue("title", tier.title())
                .addValue("description", tier.description(), Types.VARCHAR)
                .addValue("amount", tier.minAmount())
                .addValue("limit", tier.quantityLimit(), Types.INTEGER);
        if (tierNo == null) {
            tierNo = jdbc.queryForObject("""
                    INSERT INTO RewardTier (campaign_id, tier_no, title, description, min_amount, quantity_limit)
                    SELECT :campaignId, COALESCE(MAX(tier_no), 0) + 1, :title, :description, :amount, :limit
                    FROM RewardTier WHERE campaign_id = :campaignId
                    RETURNING tier_no
                    """, params, Integer.class);
        } else {
            params.addValue("tierNo", tierNo);
            int updated = jdbc.update("""
                    UPDATE RewardTier
                    SET title = :title, description = :description, min_amount = :amount, quantity_limit = :limit
                    WHERE campaign_id = :campaignId AND tier_no = :tierNo
                    """, params);
            if (updated == 0) {
                throw tierNotFound();
            }
            jdbc.update("""
                    DELETE FROM Includes WHERE campaign_id = :campaignId AND tier_no = :tierNo
                    """, params);
        }
        for (TierItemRequest line : tier.items()) {
            jdbc.update("""
                    INSERT INTO Includes (campaign_id, tier_no, item_id, quantity)
                    VALUES (:campaignId, :tierNo, :itemId, :quantity)
                    """, Map.of("campaignId", campaignId, "tierNo", tierNo,
                            "itemId", line.itemId(), "quantity", line.quantity()));
        }
        return tierNo;
    }

    public void delete(int campaignId, int tierNo) {
        int deleted = jdbc.update("""
                DELETE FROM RewardTier WHERE campaign_id = :campaignId AND tier_no = :tierNo
                """, Map.of("campaignId", campaignId, "tierNo", tierNo));
        if (deleted == 0) {
            throw tierNotFound();
        }
    }

    private static NotFoundException tierNotFound() {
        return new NotFoundException("TIER_NOT_FOUND", "Reward tier not found");
    }

    // S1. Every physical item must ship to a region. A digital-only tier ships everywhere for free.
    public List<DestinationResponse> destinations(int campaignId, int tierNo) {
        return jdbc.query("""
                SELECT r.region_id, r.region_name, COALESCE(SUM(s.cost * i.quantity), 0) AS shipping_cost
                FROM ShippingRegion r CROSS JOIN RewardTier t
                LEFT JOIN Includes i USING (campaign_id, tier_no)
                LEFT JOIN PhysicalItem ph ON ph.item_id = i.item_id
                LEFT JOIN Ships s ON s.item_id = ph.item_id AND s.region_id = r.region_id
                WHERE t.campaign_id = :campaignId AND t.tier_no = :tierNo
                GROUP BY r.region_id
                HAVING COUNT(ph.item_id) = COUNT(s.item_id)
                ORDER BY r.region_name
                """, Map.of("campaignId", campaignId, "tierNo", tierNo), DESTINATION_MAPPER);
    }
}
