package com.crowdfunding.backend.features.wallet.repository;

import java.util.Map;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

/*
 * Minimal on purpose: registration (R2) must create the member's wallet, and
 * only the wallet feature may write the Wallet table. The rest of the wallet
 * feature (balances, deposits, holds) is added when that feature is built.
 */
@Repository
public class WalletRepository {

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
}
