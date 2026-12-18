package com.crowdfunding.backend.features.reward.repository;

import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.features.reward.dto.RewardData.*;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class RewardRepository {
    private final NamedParameterJdbcTemplate db;

    public RewardRepository(NamedParameterJdbcTemplate db) {
        this.db = db;
    }

    private static final RowMapper<Tier> TIER = (r, n) -> new Tier(r.getInt(1), r.getString(2),
            r.getString(3), r.getBigDecimal(4), r.getObject(5, Integer.class), r.getObject(6, Integer.class), new ArrayList<>(),
            r.getLong(7), r.getBoolean(8), r.getBigDecimal(9), r.getObject(10, LocalDate.class));
    private static final RowMapper<Item> ITEM = (r, n) -> new Item(r.getInt(1), r.getString(2),
            r.getString(3), r.getBigDecimal(4), new ArrayList<>());
    private static final RowMapper<Region> REGION = (r, n) -> new Region(r.getInt(1), r.getString(2));
    private record TierLine(int tierNo, Line line) {}
    private record ShipmentOption(int itemId, Shipping shipping) {}

    private static final RowMapper<TierLine> INCLUSION = (r, n) -> new TierLine(r.getInt("tier_no"),
            new Line(r.getInt("item_id"), r.getInt("quantity"), r.getString("name"),
                    r.getString("description"), r.getString("item_type")));
    private static final RowMapper<ShipmentOption> SHIPPING = (r, n) -> new ShipmentOption(r.getInt("item_id"),
            new Shipping(r.getInt("region_id"), r.getBigDecimal("cost"),
                    r.getObject("estimated_delivery_date", LocalDate.class)));

    public List<Region> regions() {
        return db.query("""
                SELECT region_id,region_name FROM ShippingRegion ORDER BY region_name
                """, REGION);
    }

    public List<Tier> tiers(int id, int region) {
        var tiers = db.query("""
                SELECT t.tier_no,title,description,min_amount,quantity_limit,
                CAST(quantity_limit-count(p.backer_id) AS integer),count(p.backer_id),
                sh.available, CASE WHEN sh.available THEN sh.cost END, CASE WHEN sh.available THEN sh.delivery END
                FROM RewardTier t CROSS JOIN LATERAL (
                    SELECT count(ph.item_id)=count(s.item_id) AS available,
                    coalesce(sum(s.cost*i.quantity),0) AS cost,max(s.estimated_delivery_date) AS delivery
                    FROM Includes i JOIN PhysicalItem ph USING(item_id)
                    LEFT JOIN Ships s ON s.item_id=ph.item_id AND s.region_id=:region
                    WHERE i.campaign_id=t.campaign_id AND i.tier_no=t.tier_no
                ) sh LEFT JOIN Pledge p ON p.campaign_id=t.campaign_id AND p.tier_no=t.tier_no
                AND p.status IN ('HELD','CAPTURED') WHERE t.campaign_id=:id
                GROUP BY t.campaign_id,t.tier_no,sh.available,sh.cost,sh.delivery ORDER BY min_amount,t.tier_no
                """, Map.of("id", id,"region", region), TIER);
        // C5. Load all tier contents in one query, regardless of the number of tiers.
        var contents = new HashMap<Integer, List<Line>>();
        for (Tier tier : tiers) contents.put(tier.tierNo(), tier.items());
        var lines = db.query("""
                SELECT i.tier_no, i.item_id, i.quantity, ri.name, ri.description,
                       CASE WHEN ph.item_id IS NULL THEN 'DIGITAL' ELSE 'PHYSICAL' END AS item_type
                FROM Includes i JOIN RewardItem ri USING(item_id)
                LEFT JOIN PhysicalItem ph USING(item_id)
                WHERE i.campaign_id = :id ORDER BY i.tier_no, ri.name, i.item_id
                """, Map.of("id", id), INCLUSION);
        for (TierLine row : lines) {
            List<Line> items = contents.get(row.tierNo());
            if (items != null) items.add(row.line());
        }
        return tiers;
    }

    public List<Item> items(int id) {
        var items = db.query("""
                SELECT item_id,name,description,weight FROM RewardItem
                LEFT JOIN PhysicalItem USING(item_id) WHERE campaign_id=:id ORDER BY item_id
                """, Map.of("id", id), ITEM);
        var options = new HashMap<Integer, List<Shipping>>();
        for (Item item : items) options.put(item.itemId(), item.shipping());
        var shipping = db.query("""
                SELECT item_id, region_id, cost, estimated_delivery_date
                FROM Ships JOIN RewardItem USING(item_id)
                WHERE campaign_id = :id ORDER BY item_id, region_id
                """, Map.of("id", id), SHIPPING);
        for (ShipmentOption row : shipping) {
            List<Shipping> destinations = options.get(row.itemId());
            if (destinations != null) destinations.add(row.shipping());
        }
        return items;
    }

    public int addItem(int id, ItemRequest item) {
        int key = db.queryForObject("""
                INSERT INTO RewardItem(campaign_id,name,description)
                VALUES(:id,:name,:description) RETURNING item_id
                """,
                Map.of("id", id,"name", item.name(),"description", Objects.toString(item.description(),"")), Integer.class);
        if (item.weight() == null) {
            db.update("""
                INSERT INTO DigitalItem(item_id,link) VALUES(:item,:link)
                """, Map.of("item", key,"link", item.link()));
        } else {
            db.update("""
                INSERT INTO PhysicalItem(item_id,weight) VALUES(:item,:weight)
                """, Map.of("item", key,"weight", item.weight()));
            for (Shipping s : item.shipping())
                db.update("""
                INSERT INTO Ships(item_id,region_id,cost,estimated_delivery_date)
                VALUES(:item,:region,:cost,:delivery)
                """, Map.of("item", key,"region", s.regionId(),"cost", s.cost(),
                        "delivery", s.estimatedDeliveryDate()));
        }
        return key;
    }

    public int save(int id, Integer no, TierRequest tier) {
        var args = new HashMap<String, Object>();
        args.put("id", id);
        args.put("title", tier.title());
        args.put("description", tier.description());
        args.put("amount", tier.minAmount());
        args.put("cap", tier.quantityLimit());
        if (no == null) {
            no = db.queryForObject("""
                INSERT INTO RewardTier(campaign_id,tier_no,title,description,min_amount,quantity_limit)
                SELECT :id,COALESCE(MAX(tier_no),0)+1,:title,:description,:amount,:cap
                FROM RewardTier WHERE campaign_id=:id RETURNING tier_no
                """, args, Integer.class);
        } else {
            args.put("tier", no);
            if (db.update("""
                UPDATE RewardTier SET title=:title,description=:description,
                min_amount=:amount,quantity_limit=:cap WHERE campaign_id=:id AND tier_no=:tier
                """, args) == 0)
                throw new NotFoundException("Tier not found");
            db.update("""
                DELETE FROM Includes WHERE campaign_id=:id AND tier_no=:tier
                """, args);
        }
        for (Inclusion line : tier.items())
            db.update("""
                INSERT INTO Includes(campaign_id,tier_no,item_id,quantity)
                VALUES(:id,:tier,:item,:qty)
                """, Map.of("id", id,"tier", no,"item", line.itemId(),"qty", line.quantity()));
        return no;
    }

    public void delete(int id, int no) {
        if (db.update("""
                DELETE FROM RewardTier WHERE campaign_id=:id AND tier_no=:tier
                """,
                Map.of("id", id,"tier", no)) == 0) throw new NotFoundException("Tier not found");
    }

    private static final RowMapper<Destination> DEST = (r, n) ->
            new Destination(r.getInt(1), r.getString(2), r.getBigDecimal(3));

    public List<Destination> destinations(int id, int no) {
        return db.query("""
                SELECT r.region_id,r.region_name,coalesce(sum(s.cost*i.quantity),0)
                FROM ShippingRegion r CROSS JOIN RewardTier t
                LEFT JOIN Includes i USING(campaign_id,tier_no)
                LEFT JOIN PhysicalItem ph ON ph.item_id=i.item_id
                LEFT JOIN Ships s ON s.item_id=ph.item_id AND s.region_id=r.region_id
                WHERE t.campaign_id=:id AND t.tier_no=:no
                GROUP BY r.region_id HAVING count(ph.item_id)=count(s.item_id)
                ORDER BY r.region_name
                """, Map.of("id", id,"no", no), DEST);
    }
}
