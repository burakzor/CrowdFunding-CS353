package com.crowdfunding.backend.features;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.SQLException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

/** Exercise the database directly. Each failing statement gets its own rolled-back transaction. */
@SpringBootTest(properties = "app.scheduling.enabled=false")
@Transactional
class DatabaseIntegrityTests {
    @Autowired
    private JdbcTemplate jdbc;

    @ParameterizedTest
    @ValueSource(strings = {
            "INSERT INTO Payout (campaign_id, gross_amount, platform_fee) VALUES (1, 130, 6.50)",
            "UPDATE Payout SET campaign_id = 1 WHERE campaign_id = 5",
            "UPDATE Payout SET gross_amount = 351 WHERE campaign_id = 5",
            "UPDATE Campaign SET status = 'FAILED' WHERE campaign_id = 5",
            "UPDATE Pledge SET amount = 201 WHERE backer_id = 4 AND campaign_id = 5",
            "DELETE FROM Pledge WHERE backer_id = 6 AND campaign_id = 5",
            "UPDATE Wallet SET balance = 'NaN' WHERE member_id = 2",
            "UPDATE Wallet SET held_balance = 'NaN' WHERE member_id = 2",
            "UPDATE Pledge SET amount = 'NaN' WHERE backer_id = 4 AND campaign_id = 1",
            "UPDATE Payout SET gross_amount = 'NaN' WHERE campaign_id = 5",
            "UPDATE Pledge SET backer_id = 2 WHERE backer_id = 5 AND campaign_id = 1",
            "UPDATE Pledge SET campaign_id = 2 WHERE backer_id = 5 AND campaign_id = 1",
            "INSERT INTO TeamMember (campaign_id, member_id, role) VALUES (1, 4, 'OTHER')",
            "UPDATE TeamMember SET member_id = 4 WHERE campaign_id = 1 AND member_id = 3",
            "UPDATE Category SET parent_category_id = 2 WHERE category_id = 1",
            "UPDATE Category SET parent_category_id = 2 WHERE category_id = 5",
            "UPDATE Category SET parent_category_id = 4 WHERE category_id = 1",
            "INSERT INTO Category (name, parent_category_id) VALUES ('Third level', 2)",
            "INSERT INTO DigitalItem (item_id, link) VALUES (1, 'https://example.org/file')",
            "INSERT INTO PhysicalItem (item_id, weight) VALUES (2, 0.5)",
            "UPDATE DigitalItem SET item_id = 1 WHERE item_id = 2",
            "UPDATE Shipment SET delivered_at = ship_date - INTERVAL '2 days' WHERE backer_id = 4"
    })
    void rejectsInvalidWrites(String statement) {
        assertThatThrownBy(() -> {
            assertThat(jdbc.update(statement)).isEqualTo(1);
            // Force deferred payout checks before the test transaction rolls back.
            jdbc.execute("SET CONSTRAINTS ALL IMMEDIATE");
        }).isInstanceOf(DataIntegrityViolationException.class)
                .rootCause().isInstanceOfSatisfying(SQLException.class,
                        error -> assertThat(error.getSQLState()).isEqualTo("23514"));
    }

    @Test
    void supportsReparentingAndSubtypeReplacement() {
        assertThat(jdbc.update("UPDATE Category SET parent_category_id = 4 WHERE category_id = 2")).isOne();
        assertThat(jdbc.update("DELETE FROM DigitalItem WHERE item_id = 2")).isOne();
        assertThat(jdbc.update("INSERT INTO PhysicalItem (item_id, weight) VALUES (2, 0.5)")).isOne();
    }

    @Test
    void deliveryCanBeOnTheShippingDayInUtc() {
        jdbc.execute("SET LOCAL TIME ZONE 'America/Los_Angeles'");
        assertThat(jdbc.update("""
                UPDATE Shipment SET delivered_at = CAST(ship_date AS TIMESTAMP) AT TIME ZONE 'UTC'
                WHERE backer_id = 4 AND campaign_id = 5
                """)).isOne();
    }
}
