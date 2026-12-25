package com.crowdfunding.backend.features.campaign.repository;

import com.crowdfunding.backend.common.exception.ConflictException;
import com.crowdfunding.backend.common.exception.NotFoundException;
import com.crowdfunding.backend.common.response.PageResponse;
import com.crowdfunding.backend.features.campaign.dto.request.CampaignRequest;
import com.crowdfunding.backend.features.campaign.dto.request.ReviewRequest;
import com.crowdfunding.backend.features.campaign.dto.request.StretchGoalRequest;
import com.crowdfunding.backend.features.campaign.dto.response.CampaignResponse;
import com.crowdfunding.backend.features.campaign.dto.response.EligibilityResponse;
import com.crowdfunding.backend.features.campaign.dto.response.InvitationCandidateResponse;
import com.crowdfunding.backend.features.campaign.dto.response.InvitationResponse;
import com.crowdfunding.backend.features.campaign.dto.response.PendingInvitationResponse;
import com.crowdfunding.backend.features.campaign.dto.response.StretchGoalResponse;
import com.crowdfunding.backend.features.campaign.dto.response.TeamMemberResponse;
import com.crowdfunding.backend.features.campaign.model.CampaignAccess;
import com.crowdfunding.backend.features.campaign.model.CampaignFilter;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CampaignRepository {
    private static final RowMapper<CampaignResponse> CAMPAIGN_MAPPER = (rs, rowNum) -> new CampaignResponse(
            rs.getInt("campaign_id"), rs.getInt("creator_id"), rs.getInt("category_id"),
            rs.getString("title"), rs.getString("description"), rs.getBigDecimal("funding_goal"),
            rs.getString("status"), rs.getObject("deadline", OffsetDateTime.class),
            rs.getObject("suspended_at", OffsetDateTime.class),
            rs.getBigDecimal("current_amount"), rs.getLong("backer_count"),
            rs.getInt("progress_pct"), rs.getObject("days_left", Integer.class), rs.getString("category_name"),
            rs.getString("parent_category"), rs.getString("creator_name"), rs.getString("bio"),
            rs.getLong("campaign_count"), rs.getString("rejection_reason"));
    private static final RowMapper<CampaignAccess> ACCESS_MAPPER = (rs, rowNum) -> new CampaignAccess(
            rs.getInt("creator_id"), rs.getString("status"), rs.getBoolean("is_manager"), rs.getBoolean("is_team"));
    private static final RowMapper<InvitationCandidateResponse> CANDIDATE_MAPPER = (rs, rowNum) ->
            new InvitationCandidateResponse(rs.getInt("member_id"), rs.getString("user_name"));
    private static final RowMapper<InvitationResponse> INVITATION_MAPPER = (rs, rowNum) -> new InvitationResponse(
            rs.getInt("campaign_id"), rs.getString("title"), rs.getInt("member_id"),
            rs.getString("role"), rs.getString("status"));
    private static final RowMapper<PendingInvitationResponse> PENDING_INVITATION_MAPPER = (rs, rowNum) ->
            new PendingInvitationResponse(rs.getInt("member_id"), rs.getString("user_name"),
                    rs.getString("full_name"), rs.getString("role"),
                    rs.getObject("invited_at", OffsetDateTime.class));
    private static final RowMapper<StretchGoalResponse> GOAL_MAPPER = (rs, rowNum) -> new StretchGoalResponse(
            rs.getInt("goal_no"), rs.getString("description"), rs.getBigDecimal("target_amount"),
            rs.getObject("unlocked_at", OffsetDateTime.class), rs.getString("state"), rs.getBigDecimal("amount_to_go"));
    private static final RowMapper<TeamMemberResponse> TEAM_MAPPER = (rs, rowNum) -> new TeamMemberResponse(
            rs.getInt("user_id"), rs.getString("full_name"), rs.getString("role"),
            rs.getObject("joined_date", OffsetDateTime.class));
    private static final RowMapper<EligibilityResponse> ELIGIBILITY_MAPPER = (rs, rowNum) ->
            new EligibilityResponse(rs.getBoolean("campaign_is_live"), rs.getBoolean("not_owner_or_team"));

    private final NamedParameterJdbcTemplate jdbc;

    public CampaignRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public CampaignAccess access(int campaignId, int userId, boolean lock) {
        if (lock) {
            jdbc.queryForList("""
                    SELECT campaign_id FROM Campaign WHERE campaign_id = :campaignId FOR UPDATE
                    """, Map.of("campaignId", campaignId), Integer.class);
        }
        return jdbc.query("""
                SELECT c.creator_id, c.status, t.role = 'MANAGER' AS is_manager,
                       t.member_id IS NOT NULL AS is_team
                FROM Campaign c
                LEFT JOIN TeamMember t ON t.campaign_id = c.campaign_id AND t.member_id = :userId
                WHERE c.campaign_id = :campaignId
                """, Map.of("campaignId", campaignId, "userId", userId), ACCESS_MAPPER)
                .stream().findFirst().orElseThrow(() -> new NotFoundException("CAMPAIGN_NOT_FOUND", "Campaign not found"));
    }

    // B2 and B3 share the same filter, including the descendants of the chosen category.
    public PageResponse<CampaignResponse> explore(CampaignFilter filter) {
        var params = Map.of("category", Objects.requireNonNullElse(filter.categoryId(), 0),
                "min", Objects.requireNonNullElse(filter.minProgress(), 0),
                "max", Objects.requireNonNullElse(filter.maxProgress(), Integer.MAX_VALUE),
                "days", Objects.requireNonNullElse(filter.daysLeft(), Integer.MAX_VALUE),
                "q", filter.q(), "sort", filter.sort(), "size", filter.size(), "offset", (long) filter.page() * filter.size());
        var rows = jdbc.query("""
                WITH RECURSIVE selected AS (
                    SELECT category_id FROM Category WHERE category_id = :category
                    UNION ALL
                    SELECT child.category_id FROM Category child
                    JOIN selected parent ON child.parent_category_id = parent.category_id
                )
                SELECT l.campaign_id, l.creator_id, l.category_id, l.title, l.description,
                       l.funding_goal, 'LIVE' AS status, l.deadline, CAST(NULL AS timestamptz) AS suspended_at,
                       l.current_amount, l.backer_count,
                       l.progress_pct, l.days_left, l.category_name, parent.name AS parent_category,
                       l.creator_name, cr.bio, CAST(NULL AS text) AS rejection_reason,
                       (SELECT COUNT(*)
                        FROM Campaign x
                        WHERE x.creator_id = l.creator_id
                          AND x.status IN ('LIVE', 'SUCCESSFUL', 'FAILED')) AS campaign_count
                FROM LiveCampaignCard l
                JOIN Category cat USING (category_id)
                LEFT JOIN Category parent ON parent.category_id = cat.parent_category_id
                JOIN Creator cr ON cr.user_id = l.creator_id
                WHERE (:category = 0 OR l.category_id IN (SELECT category_id FROM selected))
                  AND l.progress_pct BETWEEN :min AND :max
                  AND l.days_left <= :days
                  AND (STRPOS(LOWER(l.title), LOWER(:q)) > 0 OR STRPOS(LOWER(l.description), LOWER(:q)) > 0)
                ORDER BY CASE WHEN :sort = 'NEWEST' THEN l.start_date END DESC,
                         CASE WHEN :sort = 'ENDING_SOON' THEN l.deadline END,
                         CASE WHEN :sort = 'MOST_FUNDED' THEN l.progress_pct END DESC,
                         CASE WHEN :sort = 'MOST_FUNDED' THEN l.current_amount END DESC, l.campaign_id
                LIMIT :size OFFSET :offset
                """, params, CAMPAIGN_MAPPER);
        long total = jdbc.queryForObject("""
                WITH RECURSIVE selected AS (
                    SELECT category_id FROM Category WHERE category_id = :category
                    UNION ALL
                    SELECT child.category_id FROM Category child
                    JOIN selected parent ON child.parent_category_id = parent.category_id
                )
                SELECT COUNT(*)
                FROM LiveCampaignCard l
                WHERE (:category = 0 OR l.category_id IN (SELECT category_id FROM selected))
                  AND l.progress_pct BETWEEN :min AND :max
                  AND l.days_left <= :days
                  AND (STRPOS(LOWER(l.title), LOWER(:q)) > 0 OR STRPOS(LOWER(l.description), LOWER(:q)) > 0)
                """, params, Long.class);
        return PageResponse.of(rows, filter.page(), filter.size(), total);
    }

    // A creator with only private drafts still has a public profile.
    public boolean creatorExists(int creatorId) {
        return jdbc.queryForObject("""
                SELECT EXISTS (SELECT 1 FROM Creator WHERE user_id = :creatorId)
                """, Map.of("creatorId", creatorId), Boolean.class);
    }

    // Public profile: include past campaigns, never team-only work or review notes.
    public List<CampaignResponse> publicCampaigns(int creatorId) {
        return jdbc.query("""
                SELECT c.campaign_id, c.creator_id, c.category_id, c.title, c.description,
                       c.funding_goal, c.status, c.deadline, c.suspended_at,
                       p.current_amount, p.backer_count, p.progress_pct,
                       CASE WHEN c.status IN ('SUSPENDED', 'FAILED', 'SUCCESSFUL') THEN 0
                            ELSE p.days_left END AS days_left,
                       cat.name AS category_name, parent.name AS parent_category,
                       u.user_name AS creator_name, cr.bio, COUNT(*) OVER () AS campaign_count,
                       CAST(NULL AS text) AS rejection_reason
                FROM Campaign c
                JOIN CampaignProgress p USING (campaign_id)
                JOIN Category cat USING (category_id)
                LEFT JOIN Category parent ON parent.category_id = cat.parent_category_id
                JOIN Creator cr ON cr.user_id = c.creator_id
                JOIN Users u ON u.user_id = c.creator_id
                WHERE c.creator_id = :creatorId AND c.status IN ('LIVE', 'SUCCESSFUL', 'FAILED')
                ORDER BY (c.status = 'LIVE') DESC, c.start_date DESC, c.campaign_id DESC
                """, Map.of("creatorId", creatorId), CAMPAIGN_MAPPER);
    }

    // C1, C2. Campaign header and creator card for detail, dashboard and review queue.
    public List<CampaignResponse> list(int userId, int campaignId, boolean review) {
        return jdbc.query("""
                SELECT c.campaign_id, c.creator_id, c.category_id, c.title, c.description,
                       c.funding_goal, c.status, c.deadline, c.suspended_at,
                       p.current_amount, p.backer_count, p.progress_pct,
                       CASE WHEN c.status IN ('SUSPENDED', 'FAILED', 'SUCCESSFUL') THEN 0
                            ELSE p.days_left END AS days_left,
                       cat.name AS category_name, parent.name AS parent_category,
                       u.user_name AS creator_name, cr.bio,
                       CASE WHEN c.status = 'REJECTED' THEN c.reason END AS rejection_reason,
                       (SELECT COUNT(*)
                        FROM Campaign x
                        WHERE x.creator_id = c.creator_id
                          AND x.status IN ('LIVE', 'SUCCESSFUL', 'FAILED')) AS campaign_count
                FROM Campaign c
                JOIN CampaignProgress p USING (campaign_id)
                JOIN Category cat USING (category_id)
                LEFT JOIN Category parent ON parent.category_id = cat.parent_category_id
                JOIN Creator cr ON cr.user_id = c.creator_id
                JOIN Users u ON u.user_id = c.creator_id
                WHERE (:campaignId > 0 AND c.campaign_id = :campaignId)
                   OR (:review AND c.status = 'PENDING_REVIEW')
                   OR (:userId > 0 AND (c.creator_id = :userId OR EXISTS (
                       SELECT 1 FROM TeamMember t
                       WHERE t.campaign_id = c.campaign_id AND t.member_id = :userId
                   )))
                ORDER BY c.created_at DESC
                """, Map.of("campaignId", campaignId, "userId", userId, "review", review), CAMPAIGN_MAPPER);
    }

    public int save(int userId, int campaignId, CampaignRequest draft) {
        var params = Map.of("userId", userId, "campaignId", campaignId, "title", draft.title(),
                "description", draft.description(), "goal", draft.fundingGoal(),
                "categoryId", draft.categoryId(), "deadline", draft.deadline());
        if (campaignId == 0) {
            return jdbc.queryForObject("""
                    INSERT INTO Campaign (creator_id, category_id, title, description, funding_goal, deadline)
                    VALUES (:userId, :categoryId, :title, :description, :goal, :deadline)
                    RETURNING campaign_id
                    """, params, Integer.class);
        }
        int updated = jdbc.update("""
                UPDATE Campaign
                SET title = :title, description = :description, category_id = :categoryId,
                    funding_goal = :goal, deadline = :deadline, status = 'DRAFT',
                    decision = NULL, admin_id = NULL, review_date = NULL, reason = NULL
                WHERE campaign_id = :campaignId
                  AND NOT EXISTS (SELECT 1 FROM StretchGoal
                                  WHERE campaign_id = :campaignId AND target_amount <= :goal)
                """, params);
        if (updated == 0) {
            throw new ConflictException("INVALID_FUNDING_GOAL",
                    "Funding goal must stay below every stretch goal. Remove or raise the stretch goals first");
        }
        return campaignId;
    }

    // K1. Review requires a valid funding window and at least one reward tier. The upper limit is
    // exactly 60 * 24 hours because chk_campaign_duration checks the same on approval.
    public void submit(int campaignId) {
        int updated = jdbc.update("""
                UPDATE Campaign
                SET status = 'PENDING_REVIEW', decision = NULL, admin_id = NULL, review_date = NULL, reason = NULL
                WHERE campaign_id = :campaignId
                  AND deadline >= CURRENT_TIMESTAMP + INTERVAL '1 day'
                  AND deadline <= CURRENT_TIMESTAMP + INTERVAL '60 days'
                  AND EXISTS (SELECT 1 FROM RewardTier WHERE campaign_id = :campaignId)
                  AND NOT EXISTS (SELECT 1 FROM StretchGoal
                                  WHERE campaign_id = :campaignId AND target_amount <= funding_goal)
                """, Map.of("campaignId", campaignId));
        if (updated == 0) {
            throw new ConflictException("CAMPAIGN_NOT_READY",
                    "The deadline must be 1 to 60 days away and stretch goals must exceed the funding goal");
        }
    }

    // K1 and T2. The transition to LIVE triggers follower notifications.
    public void review(int campaignId, int adminId, ReviewRequest request) {
        int updated = jdbc.update("""
                UPDATE Campaign
                SET admin_id = :adminId, review_date = CURRENT_TIMESTAMP,
                    decision = CASE WHEN :approved THEN 'APPROVED' ELSE 'REJECTED' END,
                    reason = NULLIF(:reason, ''),
                    status = CASE WHEN :approved THEN 'LIVE' ELSE 'REJECTED' END,
                    start_date = CASE WHEN :approved THEN CURRENT_TIMESTAMP END
                WHERE campaign_id = :campaignId AND (NOT :approved OR deadline > CURRENT_TIMESTAMP)
                """, Map.of("campaignId", campaignId, "adminId", adminId, "approved", request.approve(),
                        "reason", Objects.toString(request.reason(), "")));
        if (updated == 0) {
            throw new ConflictException("CAMPAIGN_EXPIRED", "The campaign deadline has passed");
        }
    }

    // DL3, DL4 and suspension. Update only a live campaign, once.
    public void transition(int campaignId, String status) {
        int updated = jdbc.update("""
                UPDATE Campaign c
                SET status = :status,
                    suspended_at = CASE WHEN :status = 'SUSPENDED' THEN CURRENT_TIMESTAMP END
                FROM CampaignProgress p
                WHERE c.campaign_id = :campaignId AND c.campaign_id = p.campaign_id
                  AND c.status = 'LIVE'
                  AND (:status = 'SUSPENDED' OR (c.deadline <= CURRENT_TIMESTAMP
                       AND :status = CASE WHEN p.current_amount >= c.funding_goal THEN 'SUCCESSFUL' ELSE 'FAILED' END))
                """, Map.of("campaignId", campaignId, "status", status));
        if (updated == 0) {
            throw new ConflictException("INVALID_CAMPAIGN_TRANSITION", "Invalid campaign transition");
        }
    }

    // Search user names literally (including underscores). Emails require an exact match.
    public List<InvitationCandidateResponse> searchInvitees(int campaignId, int ownerId, String query) {
        return jdbc.query("""
                SELECT m.user_id AS member_id, u.user_name
                FROM Member m
                JOIN Users u ON u.user_id = m.user_id
                WHERE u.account_status = 'ACTIVE' AND m.user_id <> :ownerId
                  AND (STRPOS(LOWER(u.user_name), LOWER(:query)) > 0
                       OR LOWER(u.user_email) = LOWER(:query))
                  AND NOT EXISTS (
                      SELECT 1 FROM TeamMember t
                      WHERE t.campaign_id = :campaignId AND t.member_id = m.user_id
                  )
                  AND NOT EXISTS (
                      SELECT 1 FROM TeamInvitation i
                      WHERE i.campaign_id = :campaignId AND i.member_id = m.user_id
                        AND i.status IN ('PENDING', 'ACCEPTED')
                  )
                  AND NOT EXISTS (
                      SELECT 1 FROM Pledge p
                      WHERE p.campaign_id = :campaignId AND p.backer_id = m.user_id
                  )
                ORDER BY (LOWER(u.user_name) = LOWER(:query)) DESC,
                         STRPOS(LOWER(u.user_name), LOWER(:query)), LOWER(u.user_name), m.user_id
                LIMIT 10
                """, Map.of("campaignId", campaignId, "ownerId", ownerId, "query", query), CANDIDATE_MAPPER);
    }

    public boolean activeMemberExists(int memberId) {
        return !jdbc.queryForList("""
                SELECT m.user_id
                FROM Member m JOIN Users u ON u.user_id = m.user_id
                WHERE m.user_id = :memberId AND u.account_status = 'ACTIVE'
                FOR KEY SHARE OF m
                """, Map.of("memberId", memberId), Integer.class).isEmpty();
    }

    public boolean hasPledge(int campaignId, int memberId) {
        return jdbc.queryForObject("""
                SELECT EXISTS (SELECT 1 FROM Pledge WHERE campaign_id = :campaignId AND backer_id = :memberId)
                """, Map.of("campaignId", campaignId, "memberId", memberId), Boolean.class);
    }

    public InvitationResponse invite(int campaignId, int memberId, String role) {
        return jdbc.query("""
                WITH invitation AS (
                    INSERT INTO TeamInvitation (campaign_id, member_id, role)
                    SELECT :campaignId, :memberId, :role
                    WHERE NOT EXISTS (SELECT 1 FROM TeamMember
                                      WHERE campaign_id = :campaignId AND member_id = :memberId)
                    ON CONFLICT (campaign_id, member_id) DO UPDATE
                    SET role = :role, status = 'PENDING', invited_at = CURRENT_TIMESTAMP
                    WHERE TeamInvitation.status = 'DECLINED'
                    RETURNING campaign_id, member_id, role, status
                )
                SELECT i.campaign_id, c.title, i.member_id, i.role, i.status
                FROM invitation i JOIN Campaign c USING (campaign_id)
                """, Map.of("campaignId", campaignId, "memberId", memberId, "role", role), INVITATION_MAPPER)
                .stream().findFirst().orElseThrow(() -> new ConflictException(
                        "TEAM_INVITATION_EXISTS", "Already invited or on the team"));
    }

    // Expose the title only to the invitee without granting access to draft details.
    // An invitation cannot be accepted after pledging, so both lists leave those out.
    public List<InvitationResponse> invitations(int memberId) {
        return jdbc.query("""
                SELECT i.campaign_id, c.title, i.member_id, i.role, i.status
                FROM TeamInvitation i JOIN Campaign c USING (campaign_id)
                WHERE i.member_id = :memberId AND i.status = 'PENDING'
                  AND c.status NOT IN ('SUSPENDED', 'FAILED', 'SUCCESSFUL')
                  AND NOT EXISTS (SELECT 1 FROM Pledge p
                                  WHERE p.campaign_id = i.campaign_id AND p.backer_id = i.member_id)
                ORDER BY i.invited_at DESC, i.campaign_id
                """, Map.of("memberId", memberId), INVITATION_MAPPER);
    }

    public List<PendingInvitationResponse> pendingInvitations(int campaignId) {
        return jdbc.query("""
                SELECT i.member_id, u.user_name, u.full_name, i.role, i.invited_at
                FROM TeamInvitation i JOIN Users u ON u.user_id = i.member_id
                JOIN Campaign c ON c.campaign_id = i.campaign_id
                WHERE i.campaign_id = :campaignId AND i.status = 'PENDING'
                  AND c.status NOT IN ('SUSPENDED', 'FAILED', 'SUCCESSFUL')
                  AND NOT EXISTS (SELECT 1 FROM Pledge p
                                  WHERE p.campaign_id = i.campaign_id AND p.backer_id = i.member_id)
                ORDER BY i.invited_at DESC, i.member_id
                """, Map.of("campaignId", campaignId), PENDING_INVITATION_MAPPER);
    }

    public void respond(int campaignId, int memberId, boolean accept) {
        var params = Map.of("campaignId", campaignId, "memberId", memberId, "status", accept ? "ACCEPTED" : "DECLINED");
        int updated = jdbc.update("""
                UPDATE TeamInvitation SET status = :status
                WHERE campaign_id = :campaignId AND member_id = :memberId AND status = 'PENDING'
                """, params);
        if (updated == 0) {
            throw new NotFoundException("INVITATION_NOT_FOUND", "No pending invitation");
        }
        if (!accept) {
            return;
        }
        int joined = jdbc.update("""
                INSERT INTO TeamMember (campaign_id, member_id, role)
                SELECT campaign_id, member_id, role FROM TeamInvitation
                WHERE campaign_id = :campaignId AND member_id = :memberId
                  AND NOT EXISTS (SELECT 1 FROM Pledge WHERE campaign_id = :campaignId AND backer_id = :memberId)
                """, params);
        if (joined == 0) {
            throw new ConflictException("BACKER_ON_TEAM", "Backers cannot join their campaign team");
        }
    }

    // C3. The lowest pending target is NEXT.
    public List<StretchGoalResponse> goals(int campaignId) {
        return jdbc.query("""
                SELECT goal_no, description, target_amount, unlocked_at,
                       CASE WHEN unlocked_at IS NOT NULL THEN 'UNLOCKED'
                            WHEN target_amount = MIN(target_amount) FILTER (WHERE unlocked_at IS NULL) OVER ()
                            THEN 'NEXT' ELSE 'LOCKED' END AS state,
                       CASE WHEN unlocked_at IS NULL THEN target_amount - current_amount END AS amount_to_go
                FROM StretchGoal JOIN CampaignProgress USING (campaign_id)
                WHERE campaign_id = :campaignId
                ORDER BY target_amount
                """, Map.of("campaignId", campaignId), GOAL_MAPPER);
    }

    public int addGoal(int campaignId, StretchGoalRequest goal) {
        return jdbc.queryForList("""
                INSERT INTO StretchGoal (campaign_id, goal_no, description, target_amount)
                SELECT :campaignId, COALESCE((SELECT MAX(goal_no) FROM StretchGoal
                                              WHERE campaign_id = :campaignId), 0) + 1, :description, :amount
                FROM Campaign WHERE campaign_id = :campaignId AND funding_goal < :amount
                RETURNING goal_no
                """, Map.of("campaignId", campaignId, "amount", goal.targetAmount(),
                        "description", goal.description()), Integer.class)
                .stream().findFirst().orElseThrow(() -> new ConflictException(
                        "INVALID_STRETCH_GOAL", "Stretch goal must exceed funding goal"));
    }

    public void editGoal(int campaignId, int goalNo, StretchGoalRequest goal) {
        var params = Map.of("campaignId", campaignId, "goalNo", goalNo,
                "description", goal.description(), "amount", goal.targetAmount());
        int updated = jdbc.update("""
                UPDATE StretchGoal g
                SET description = :description, target_amount = :amount
                FROM Campaign c
                WHERE g.campaign_id = :campaignId AND g.goal_no = :goalNo
                  AND c.campaign_id = g.campaign_id AND c.funding_goal < :amount
                """, params);
        if (updated == 0) {
            if (jdbc.queryForList("""
                    SELECT goal_no FROM StretchGoal
                    WHERE campaign_id = :campaignId AND goal_no = :goalNo
                    """, params, Integer.class).isEmpty()) {
                throw goalNotFound();
            }
            throw new ConflictException("INVALID_STRETCH_GOAL", "Stretch goal must exceed funding goal");
        }
    }

    public void deleteGoal(int campaignId, int goalNo) {
        int deleted = jdbc.update("""
                DELETE FROM StretchGoal
                WHERE campaign_id = :campaignId AND goal_no = :goalNo
                """, Map.of("campaignId", campaignId, "goalNo", goalNo));
        if (deleted == 0) {
            throw goalNotFound();
        }
    }

    private static NotFoundException goalNotFound() {
        return new NotFoundException("STRETCH_GOAL_NOT_FOUND", "Stretch goal not found");
    }

    // P2 step 4. Never count refunded pledges or re-stamp an unlocked goal.
    public void unlock(int campaignId) {
        jdbc.update("""
                UPDATE StretchGoal SET unlocked_at = CURRENT_TIMESTAMP
                WHERE campaign_id = :campaignId AND unlocked_at IS NULL
                  AND target_amount <= (SELECT COALESCE(SUM(amount), 0) FROM Pledge
                                        WHERE campaign_id = :campaignId AND status IN ('HELD', 'CAPTURED'))
                """, Map.of("campaignId", campaignId));
    }

    // C4. The campaign owner is listed first.
    public List<TeamMemberResponse> team(int campaignId) {
        return jdbc.query("""
                SELECT user_id, full_name, role, joined_date FROM (
                    SELECT user_id, full_name, 'OWNER' AS role, c.created_at AS joined_date
                    FROM Campaign c
                    JOIN Users ON user_id = creator_id
                    WHERE campaign_id = :campaignId
                    UNION ALL
                    SELECT user_id, full_name, role, joined_date
                    FROM TeamMember
                    JOIN Users ON user_id = member_id
                    WHERE campaign_id = :campaignId
                ) AS team
                ORDER BY role = 'OWNER' DESC, joined_date, user_id
                """, Map.of("campaignId", campaignId), TEAM_MAPPER);
    }

    // C7. BE3 must check again inside the pledge transaction.
    public EligibilityResponse eligibility(int campaignId, int userId) {
        return jdbc.queryForObject("""
                SELECT status = 'LIVE' AND deadline > CURRENT_TIMESTAMP AS campaign_is_live,
                       creator_id <> :userId AND NOT EXISTS (
                           SELECT 1 FROM TeamMember WHERE campaign_id = :campaignId AND member_id = :userId
                       ) AS not_owner_or_team
                FROM Campaign WHERE campaign_id = :campaignId
                """, Map.of("campaignId", campaignId, "userId", userId), ELIGIBILITY_MAPPER);
    }
}
