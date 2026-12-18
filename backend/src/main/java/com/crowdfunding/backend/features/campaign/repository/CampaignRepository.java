package com.crowdfunding.backend.features.campaign.repository;

import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.campaign.dto.CampaignData.*;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CampaignRepository {
    private final NamedParameterJdbcTemplate db;

    public CampaignRepository(NamedParameterJdbcTemplate db) {
        this.db = db;
    }

    private static final RowMapper<Campaign> ROW = (r, n) -> new Campaign(
            r.getInt("campaign_id"), r.getInt("creator_id"), r.getInt("category_id"),
            r.getString("title"), r.getString("description"), r.getBigDecimal("funding_goal"),
            r.getString("status"), r.getObject("deadline", OffsetDateTime.class),
            r.getBigDecimal("current_amount"), r.getLong("backer_count"),
            r.getInt("progress_pct"), r.getObject("days_left", Integer.class), r.getString("category_name"),
            r.getString("parent_category"), r.getString("creator_name"), r.getString("bio"), r.getLong("campaign_count"),
            r.getString("rejection_reason"));
    private static final RowMapper<Access> ACCESS = (r, n) -> new Access(
            r.getInt(1), r.getString(2), r.getBoolean(3), r.getBoolean(4));
    private static final RowMapper<Invite> INVITE = (r, n) -> new Invite(
            r.getInt(1), r.getInt(2), r.getString(3), r.getString(4));
    private static final RowMapper<Goal> GOAL = (r, n) -> new Goal(
            r.getInt(1), r.getString(2), r.getBigDecimal(3), r.getObject(4, OffsetDateTime.class), r.getString(5), r.getBigDecimal(6));

    public Access access(int id, int uid, boolean lock) {
        if (lock) db.queryForList("""
                SELECT campaign_id FROM Campaign WHERE campaign_id=:id FOR UPDATE
                """,
                Map.of("id", id), Integer.class);
        return db.query("""
                SELECT c.creator_id,c.status,t.role='MANAGER',t.member_id IS NOT NULL
                FROM Campaign c LEFT JOIN TeamMember t ON t.campaign_id=c.campaign_id AND t.member_id=:uid
                WHERE c.campaign_id=:id
                """, Map.of("id", id,"uid", uid), ACCESS).stream().findFirst()
                .orElseThrow(() -> new NotFoundException("Campaign not found"));
    }

    // B2 and B3 share the same filter, including the descendants of the chosen category.
    public PageResponse<Campaign> explore(Filter f) {
        var args = Map.of("category", Objects.requireNonNullElse(f.categoryId(), 0),
                "min", Objects.requireNonNullElse(f.minProgress(), 0),
                "max", Objects.requireNonNullElse(f.maxProgress(), Integer.MAX_VALUE),
                "days", Objects.requireNonNullElse(f.daysLeft(), Integer.MAX_VALUE),
                "q", f.q(),"sort", f.sort(),"size", f.size(),"offset", (long)f.page()*f.size());
        var rows = db.query("""
                WITH RECURSIVE selected AS (
                    SELECT category_id FROM Category WHERE category_id = :category
                    UNION ALL
                    SELECT child.category_id FROM Category child
                    JOIN selected parent ON child.parent_category_id = parent.category_id
                )
                SELECT l.*, 'LIVE' AS status, CAST(NULL AS text) AS rejection_reason, parent.name AS parent_category, cr.bio,
                (SELECT count(*) FROM Campaign x WHERE x.creator_id=l.creator_id
                AND x.status IN ('LIVE','SUCCESSFUL','FAILED')) AS campaign_count
                FROM LiveCampaignCard l JOIN Category cat USING(category_id)
                LEFT JOIN Category parent ON parent.category_id=cat.parent_category_id
                JOIN Creator cr ON cr.user_id=l.creator_id
                WHERE (:category=0 OR l.category_id IN (SELECT category_id FROM selected))
                AND l.progress_pct BETWEEN :min AND :max AND l.days_left<=:days
                AND (l.title ILIKE '%' || :q || '%' OR l.description ILIKE '%' || :q || '%')
                ORDER BY CASE WHEN :sort='NEWEST' THEN l.start_date END DESC,
                CASE WHEN :sort='ENDING_SOON' THEN l.deadline END,
                CASE WHEN :sort='MOST_FUNDED' THEN l.progress_pct END DESC,
                CASE WHEN :sort='MOST_FUNDED' THEN l.current_amount END DESC,l.campaign_id
                LIMIT :size OFFSET :offset
                """, args, ROW);
        long total = db.queryForObject("""
                WITH RECURSIVE selected AS (
                    SELECT category_id FROM Category WHERE category_id = :category
                    UNION ALL
                    SELECT child.category_id FROM Category child
                    JOIN selected parent ON child.parent_category_id = parent.category_id
                )
                SELECT count(*) FROM LiveCampaignCard l
                WHERE (:category=0 OR l.category_id IN (SELECT category_id FROM selected))
                AND l.progress_pct BETWEEN :min AND :max AND l.days_left<=:days
                AND (l.title ILIKE '%' || :q || '%' OR l.description ILIKE '%' || :q || '%')
                """, args, Long.class);
        return PageResponse.of(rows, f.page(), f.size(), total);
    }

    public List<Campaign> list(int uid, int id, boolean review) {
        return db.query("""
                SELECT c.*,p.*,CASE WHEN c.status='REJECTED' THEN c.reason END AS rejection_reason,
                cat.name AS category_name,parent.name AS parent_category,
                u.user_name AS creator_name,cr.bio,(SELECT count(*) FROM Campaign x WHERE x.creator_id=c.creator_id
                AND x.status IN ('LIVE','SUCCESSFUL','FAILED')) AS campaign_count
                FROM Campaign c JOIN CampaignProgress p USING(campaign_id)
                JOIN Category cat USING(category_id) LEFT JOIN Category parent ON parent.category_id=cat.parent_category_id
                JOIN Creator cr ON cr.user_id=c.creator_id JOIN Users u ON u.user_id=c.creator_id
                WHERE (:id>0 AND c.campaign_id=:id)
                OR (:review AND c.status='PENDING_REVIEW')
                OR (:uid>0 AND (creator_id=:uid OR EXISTS (SELECT 1 FROM TeamMember t
                    WHERE t.campaign_id=c.campaign_id AND member_id=:uid)))
                ORDER BY c.created_at DESC
                """, Map.of("id", id,"uid", uid,"review", review), ROW);
    }

    public int save(int uid, int id, Draft d) {
        var args = Map.of("uid", uid,"id", id,"title", d.title(),"description", d.description(),
                "goal", d.fundingGoal(),"category", d.categoryId(),"deadline", d.deadline());
        if (id == 0) return db.queryForObject("""
                INSERT INTO Campaign(creator_id,category_id,title,description,funding_goal,deadline)
                VALUES(:uid,:category,:title,:description,:goal,:deadline) RETURNING campaign_id
                """, args, Integer.class);
        db.update("""
                UPDATE Campaign SET title=:title,description=:description,category_id=:category,
                funding_goal=:goal,deadline=:deadline,status='DRAFT',decision=NULL,admin_id=NULL,review_date=NULL,reason=NULL
                WHERE campaign_id=:id
                """, args);
        return id;
    }

    public void submit(int id) {
        if (db.update("""
                UPDATE Campaign SET status='PENDING_REVIEW',decision=NULL,admin_id=NULL,
                    review_date=NULL,reason=NULL WHERE campaign_id=:id
                AND deadline>CURRENT_TIMESTAMP AND deadline<=CURRENT_TIMESTAMP+INTERVAL '60 days'
                AND EXISTS (SELECT 1 FROM RewardTier WHERE campaign_id=:id)
                AND NOT EXISTS (SELECT 1 FROM StretchGoal WHERE campaign_id=:id AND target_amount<=funding_goal)
                """,
                Map.of("id", id)) == 0) throw new ConflictException("Check deadline, tiers and stretch goals");
    }

    public void review(int id, int uid, Review d) {
        if (db.update("""
                UPDATE Campaign SET admin_id=:uid,review_date=CURRENT_TIMESTAMP,
                decision=CASE WHEN :ok THEN 'APPROVED' ELSE 'REJECTED' END,reason=NULLIF(:reason,''),
                status=CASE WHEN :ok THEN 'LIVE' ELSE 'REJECTED' END,
                start_date=CASE WHEN :ok THEN CURRENT_TIMESTAMP END
                WHERE campaign_id=:id AND (NOT :ok OR deadline>CURRENT_TIMESTAMP)
                """,
                Map.of("id", id,"uid", uid,"ok", d.approve(),"reason", Objects.toString(d.reason(),""))) == 0)
            throw new ConflictException("Deadline passed");
    }

    public void transition(int id, String status) {
        if (db.update("""
                UPDATE Campaign c SET status=:status FROM CampaignProgress p
                WHERE c.campaign_id=:id AND c.campaign_id=p.campaign_id AND c.status='LIVE'
                AND (:status='SUSPENDED' OR (deadline<=CURRENT_TIMESTAMP AND
                    :status=CASE WHEN current_amount>=funding_goal THEN 'SUCCESSFUL' ELSE 'FAILED' END))
                """,
                Map.of("id", id,"status", status)) == 0) throw new ConflictException("Invalid transition");
    }

    public void invite(int id, int uid, String role) {
        if (db.update("""
                INSERT INTO TeamInvitation(campaign_id,member_id,role)
                SELECT :id,:uid,:role WHERE NOT EXISTS
                (SELECT 1 FROM TeamMember WHERE campaign_id=:id AND member_id=:uid)
                ON CONFLICT(campaign_id,member_id) DO UPDATE SET role=:role,status='PENDING',invited_at=CURRENT_TIMESTAMP
                WHERE TeamInvitation.status='DECLINED'
                """, Map.of("id", id,"uid", uid,"role", role)) == 0)
            throw new ConflictException("Already invited or on the team");
    }

    public List<Invite> invitations(int uid) {
        return db.query("""
                SELECT campaign_id,member_id,role,status FROM TeamInvitation
                WHERE member_id=:uid AND status='PENDING' ORDER BY invited_at DESC
                """, Map.of("uid", uid), INVITE);
    }

    public void respond(int id, int uid, boolean accept) {
        var args = Map.of("id", id,"uid", uid,"status", accept?"ACCEPTED":"DECLINED");
        if (db.update("""
                UPDATE TeamInvitation SET status=:status
                WHERE campaign_id=:id AND member_id=:uid AND status='PENDING'
                """, args) == 0)
            throw new NotFoundException("No pending invitation");
        if (accept && db.update("""
                INSERT INTO TeamMember(campaign_id,member_id,role)
                SELECT campaign_id,member_id,role FROM TeamInvitation WHERE campaign_id=:id AND member_id=:uid
                AND NOT EXISTS (SELECT 1 FROM Pledge WHERE campaign_id=:id AND backer_id=:uid)
                """, args) == 0)
            throw new ConflictException("Backers cannot join their campaign team");
    }

    public List<Goal> goals(int id) {
        return db.query("""
                SELECT goal_no,description,target_amount,unlocked_at,
                CASE WHEN unlocked_at IS NOT NULL THEN 'UNLOCKED'
                     WHEN target_amount=MIN(target_amount) FILTER(WHERE unlocked_at IS NULL) OVER() THEN 'NEXT'
                     ELSE 'LOCKED' END,
                CASE WHEN unlocked_at IS NULL THEN target_amount-current_amount END
                FROM StretchGoal JOIN CampaignProgress USING(campaign_id)
                WHERE campaign_id=:id ORDER BY target_amount
                """, Map.of("id", id), GOAL);
    }

    public void addGoal(int id, GoalRequest d) {
        if (db.update("""
                INSERT INTO StretchGoal(campaign_id,goal_no,description,target_amount)
                SELECT :id,1+COALESCE((SELECT MAX(goal_no) FROM StretchGoal WHERE campaign_id=:id),0),:description,:amount
                FROM Campaign WHERE campaign_id=:id AND funding_goal<:amount
                """,
                Map.of("id", id,"amount", d.targetAmount(),"description", d.description())) == 0)
            throw new ConflictException("Stretch goal must exceed funding goal");
    }

    public void unlock(int id) {
        db.update("""
                UPDATE StretchGoal s SET unlocked_at=CURRENT_TIMESTAMP FROM CampaignProgress p
                WHERE s.campaign_id=:id AND s.campaign_id=p.campaign_id AND unlocked_at IS NULL
                AND target_amount<=current_amount
                """, Map.of("id", id));
    }

    private static final RowMapper<Team> TEAM = (r, n) -> new Team(r.getInt(1), r.getString(2),
            r.getString(3), r.getObject(4, OffsetDateTime.class));
    private static final RowMapper<Eligibility> CHECK = (r, n) -> new Eligibility(r.getBoolean(1), r.getBoolean(2));

    public List<Team> team(int id) {
        return db.query("""
                SELECT * FROM (
                    SELECT user_id,full_name,'OWNER' AS role,c.created_at AS joined_date
                    FROM Campaign c JOIN Users ON user_id=creator_id WHERE campaign_id=:id
                    UNION ALL
                    SELECT user_id,full_name,role,joined_date FROM TeamMember JOIN Users ON user_id=member_id
                    WHERE campaign_id=:id
                ) t ORDER BY role='OWNER' DESC,joined_date
                """, Map.of("id", id), TEAM);
    }

    public Eligibility eligibility(int id, int uid) {
        return db.queryForObject("""
                SELECT status='LIVE' AND deadline>CURRENT_TIMESTAMP,
                    creator_id<>:uid AND NOT EXISTS(SELECT FROM TeamMember WHERE campaign_id=:id AND member_id=:uid)
                FROM Campaign WHERE campaign_id=:id
                """, Map.of("id", id,"uid", uid), CHECK);
    }
}
