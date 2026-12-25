package com.crowdfunding.backend.features.wallet.repository;

import com.crowdfunding.backend.common.exception.BusinessRuleException;
import com.crowdfunding.backend.features.wallet.model.Wallet;
import com.crowdfunding.backend.features.wallet.model.WalletHold;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Supplier;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class WalletRepository {

    private static final RowMapper<Wallet> WALLET_MAPPER = (rs, rowNum) -> new Wallet(
            rs.getInt("wallet_id"),
            rs.getBigDecimal("balance"),
            rs.getBigDecimal("held_balance"),
            rs.getBigDecimal("total_balance"));

    private static final RowMapper<WalletHold> HOLD_MAPPER = (rs, rowNum) -> new WalletHold(
            rs.getInt("campaign_id"),
            rs.getString("title"),
            rs.getObject("deadline", OffsetDateTime.class),
            rs.getInt("days_left"),
            rs.getBigDecimal("amount"),
            rs.getObject("pledge_date", OffsetDateTime.class));

    private final NamedParameterJdbcTemplate jdbc;

    public WalletRepository(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    // R2, last step: every member has exactly one wallet, starting at zero.
    public void insertWallet(int memberId) {
        String sql = """
                INSERT INTO Wallet (member_id)
                VALUES (:memberId)
                """;
        jdbc.update(sql, Map.of("memberId", memberId));
    }

    // W1.
    public Optional<Wallet> findByMember(int memberId) {
        String sql = """
                SELECT wallet_id, balance, held_balance,
                       balance + held_balance AS total_balance
                FROM Wallet
                WHERE member_id = :memberId
                """;
        return jdbc.query(sql, Map.of("memberId", memberId), WALLET_MAPPER).stream().findFirst();
    }

    // W2.
    public Optional<Wallet> deposit(int memberId, BigDecimal amount) {
        String sql = """
                UPDATE Wallet
                SET balance = balance + :amount
                WHERE member_id = :memberId
                  AND :amount > 0
                  AND balance + held_balance + :amount <= 9999999999.99
                RETURNING wallet_id, balance, held_balance,
                          balance + held_balance AS total_balance
                """;
        return updateBalance(() -> jdbc.query(sql, Map.of("memberId", memberId, "amount", amount), WALLET_MAPPER)
                .stream().findFirst());
    }

    // W3.
    public List<WalletHold> findActiveHolds(int memberId) {
        String sql = """
                SELECT c.campaign_id, c.title, c.deadline, cp.days_left,
                       p.amount, p.pledge_date
                FROM Pledge p
                INNER JOIN Campaign c ON c.campaign_id = p.campaign_id
                INNER JOIN CampaignProgress cp ON cp.campaign_id = p.campaign_id
                WHERE p.backer_id = :memberId
                  AND p.status = 'HELD'
                ORDER BY p.pledge_date DESC
                """;
        return jdbc.query(sql, Map.of("memberId", memberId), HOLD_MAPPER);
    }

    // P2 step 3. 0 rows: the balance is insufficient.
    public int hold(int memberId, BigDecimal amount) {
        String sql = """
                UPDATE Wallet
                SET balance = balance - :amount,
                    held_balance = held_balance + :amount
                WHERE member_id = :memberId AND balance >= :amount
                """;
        return updateBalance(() -> jdbc.update(sql, Map.of("memberId", memberId, "amount", amount)));
    }

    // DL3 step 3. A backer has at most one pledge per campaign, so the subquery returns one row.
    public int captureHolds(int campaignId) {
        String sql = """
                UPDATE Wallet
                SET held_balance = held_balance - (SELECT p.amount
                                                   FROM Pledge p
                                                   WHERE p.backer_id = Wallet.member_id
                                                     AND p.campaign_id = :campaignId
                                                     AND p.status = 'HELD')
                WHERE member_id IN (SELECT backer_id
                                    FROM Pledge
                                    WHERE campaign_id = :campaignId AND status = 'HELD')
                """;
        return updateBalance(() -> jdbc.update(sql, Map.of("campaignId", campaignId)));
    }

    // DL4 step 2.
    public int releaseHolds(int campaignId) {
        String sql = """
                UPDATE Wallet
                SET balance = balance + (SELECT p.amount
                                         FROM Pledge p
                                         WHERE p.backer_id = Wallet.member_id
                                           AND p.campaign_id = :campaignId
                                           AND p.status = 'HELD'),
                    held_balance = held_balance - (SELECT p.amount
                                                   FROM Pledge p
                                                   WHERE p.backer_id = Wallet.member_id
                                                     AND p.campaign_id = :campaignId
                                                     AND p.status = 'HELD')
                WHERE member_id IN (SELECT backer_id
                                    FROM Pledge
                                    WHERE campaign_id = :campaignId AND status = 'HELD')
                """;
        return updateBalance(() -> jdbc.update(sql, Map.of("campaignId", campaignId)));
    }

    // DL3 step 4. 0 rows: the payout is not recorded yet.
    public int payCreator(int campaignId) {
        String sql = """
                UPDATE Wallet
                SET balance = balance + (SELECT gross_amount - platform_fee
                                         FROM Payout
                                         WHERE campaign_id = :campaignId)
                WHERE member_id = (SELECT c.creator_id
                                   FROM Campaign c
                                   INNER JOIN Payout po ON po.campaign_id = c.campaign_id
                                   WHERE c.campaign_id = :campaignId)
                """;
        return updateBalance(() -> jdbc.update(sql, Map.of("campaignId", campaignId)));
    }

    // DL3 step 5.
    public int creditReferrers(int campaignId, BigDecimal referralRate) {
        String sql = """
                WITH credits AS (
                    SELECT r.referrer_id, SUM(ROUND(p.amount * :referralRate, 2)) AS amount
                    FROM Referral r
                    INNER JOIN Pledge p ON p.backer_id = r.backer_id AND p.campaign_id = r.campaign_id
                    INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
                    WHERE r.campaign_id = :campaignId AND r.status = 'CONFIRMED' AND p.status = 'HELD'
                      AND c.creator_id <> r.referrer_id
                      AND NOT EXISTS (SELECT 1 FROM TeamMember tm
                                      WHERE tm.campaign_id = r.campaign_id AND tm.member_id = r.referrer_id)
                    GROUP BY r.referrer_id
                )
                UPDATE Wallet w
                SET balance = w.balance + credits.amount
                FROM credits
                WHERE w.member_id = credits.referrer_id
                """;
        return updateBalance(() -> jdbc.update(sql, Map.of("campaignId", campaignId, "referralRate", referralRate)));
    }
    // Let PostgreSQL perform the atomic update. A numeric overflow elsewhere is not a wallet error.
    private static <T> T updateBalance(Supplier<T> update) {
        try {
            return update.get();
        } catch (DataIntegrityViolationException ex) {
            if (ex.getMostSpecificCause() instanceof SQLException sql && "22003".equals(sql.getSQLState())) {
                throw new BusinessRuleException("WALLET_BALANCE_LIMIT_EXCEEDED",
                        "Wallet amount exceeds the supported range");
            }
            throw ex;
        }
    }
}
