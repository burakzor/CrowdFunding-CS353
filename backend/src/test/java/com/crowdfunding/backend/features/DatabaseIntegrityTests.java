package com.crowdfunding.backend.features;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.sql.SQLException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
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
            "INSERT INTO TeamMember (campaign_id, member_id, role) VALUES (1, 2, 'OTHER')",
            "UPDATE TeamMember SET member_id = 2 WHERE campaign_id = 1 AND member_id = 3",
            // Tier 1 of campaign 1 costs 50 plus 5 for Turkey (1) or 15 for Europe (2), and skips region 4.
            "UPDATE Pledge SET amount = 54.99 WHERE backer_id = 4 AND campaign_id = 1",
            "UPDATE Pledge SET region_id = 2 WHERE backer_id = 4 AND campaign_id = 1",
            "UPDATE Pledge SET amount = 500, region_id = 4 WHERE backer_id = 4 AND campaign_id = 1",
            "UPDATE Pledge SET tier_no = 1 WHERE backer_id = 5 AND campaign_id = 1",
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

    @ParameterizedTest
    @CsvSource(delimiter = '|', textBlock = """
            INSERT INTO Users (full_name, user_name, user_email, password) VALUES ('X', 'x1', 'x1@example.org', 'x') | either an admin or a member
            INSERT INTO Admin (user_id) VALUES (4) | either an admin or a member
            INSERT INTO Member (user_id) VALUES (1) | either an admin or a member
            INSERT INTO RewardItem (campaign_id, name) VALUES (3, 'Ghost') | must be physical or digital
            DELETE FROM DigitalItem WHERE item_id = 2 | must be physical or digital
            UPDATE Campaign SET status = 'LIVE' WHERE campaign_id = 5 | cannot change from SUCCESSFUL to LIVE
            UPDATE Campaign SET status = 'DRAFT' WHERE campaign_id = 1 | cannot change from LIVE to DRAFT
            UPDATE Campaign SET status = 'LIVE' WHERE campaign_id = 3 | cannot change from DRAFT to LIVE
            UPDATE Pledge SET status = 'HELD' WHERE backer_id = 4 AND campaign_id = 5 | cannot change from CAPTURED to HELD
            UPDATE Pledge SET status = 'REFUNDED' WHERE backer_id = 4 AND campaign_id = 5 | cannot change from CAPTURED to REFUNDED
            UPDATE RewardTier SET quantity_limit = 1 WHERE campaign_id = 1 AND tier_no = 1 | below its number of pledges
            INSERT INTO Shipment (backer_id, campaign_id, street, city, postal_code, country) VALUES (4, 1, 'S', 'C', '1', 'T') | Only a collected pledge
            INSERT INTO DeliveryReport (backer_id, campaign_id, description) VALUES (4, 1, 'Late') | Only a collected pledge
            INSERT INTO StretchGoal (campaign_id, goal_no, description, target_amount) VALUES (1, 9, 'Low', 10000) | above the funding goal
            UPDATE Campaign SET funding_goal = 15000 WHERE campaign_id = 1 | below every stretch goal
            INSERT INTO Referral (backer_id, campaign_id, referrer_id) VALUES (4, 1, 2) | cannot refer backers
            INSERT INTO Referral (backer_id, campaign_id, referrer_id) VALUES (4, 1, 3) | cannot refer backers
            UPDATE Answers SET answer_text = 'Late' WHERE backer_id = 4 AND question_no = 1 | is closed
            INSERT INTO Tags (comment_id, member_id) VALUES (1, 4) | Only the campaign team
            """)
    void refusesWritesThatBreakATriggerRule(String statement, String message) {
        assertThatThrownBy(() -> {
            assertThat(jdbc.update(statement)).isEqualTo(1);
            jdbc.execute("SET CONSTRAINTS ALL IMMEDIATE");
        }).isInstanceOf(DataIntegrityViolationException.class).hasMessageContaining(message);
    }

    @Test
    void aSoldOutTierAcceptsNoOtherPledge() {
        jdbc.update("UPDATE RewardTier SET quantity_limit = 2 WHERE campaign_id = 1 AND tier_no = 1");
        assertThatThrownBy(() -> jdbc.update(
                "UPDATE Pledge SET tier_no = 1, amount = 65 WHERE backer_id = 5 AND campaign_id = 1"))
                .hasMessageContaining("sold out");
    }

    @Test
    void aDigitalRewardIsNotShipped() {
        jdbc.update("DELETE FROM Shipment WHERE campaign_id = 5");
        jdbc.update("DELETE FROM Includes i USING PhysicalItem p WHERE p.item_id = i.item_id AND i.campaign_id = 5");
        assertThatThrownBy(() -> jdbc.update("""
                INSERT INTO Shipment (backer_id, campaign_id, street, city, postal_code, country)
                VALUES (4, 5, 'S', 'C', '1', 'T')
                """)).hasMessageContaining("Only a collected pledge");
    }

    @Test
    void repliesHaveOneLevel() {
        String insert = """
                INSERT INTO Comment (user_id, campaign_id, parent_comment_id, content)
                VALUES (4, 1, ?, 'x') RETURNING comment_id
                """;
        Integer parent = jdbc.queryForObject(insert, Integer.class, (Object) null);
        Integer other = jdbc.queryForObject(insert, Integer.class, (Object) null);
        Integer reply = jdbc.queryForObject(insert, Integer.class, parent);
        // A failed statement ends the transaction, so each attempt gets a savepoint.
        for (Integer[] link : new Integer[][]{{other, reply}, {parent, other}}) {
            jdbc.execute("SAVEPOINT attempt");
            assertThatThrownBy(() -> jdbc.update("UPDATE Comment SET parent_comment_id = ? WHERE comment_id = ?",
                    link[1], link[0])).hasMessageContaining("cannot have replies");
            jdbc.execute("ROLLBACK TO SAVEPOINT attempt");
        }
    }

    @Test
    void supportsReparentingAndSubtypeReplacement() {
        assertThat(jdbc.update("UPDATE Category SET parent_category_id = 4 WHERE category_id = 2")).isOne();
        assertThat(jdbc.update("DELETE FROM DigitalItem WHERE item_id = 2")).isOne();
        assertThat(jdbc.update("INSERT INTO PhysicalItem (item_id, weight) VALUES (2, 0.5)")).isOne();
        jdbc.execute("SET CONSTRAINTS ALL IMMEDIATE");
    }

    @Test
    void acceptsAPledgeOfExactlyTheMinimumPlusShipping() {
        assertThat(jdbc.update("UPDATE Pledge SET amount = 65, region_id = 2 WHERE backer_id = 4 AND campaign_id = 1"))
                .isOne();
        // A digital tier has no shipping, so every region works.
        assertThat(jdbc.update("UPDATE Pledge SET region_id = 4 WHERE backer_id = 5 AND campaign_id = 1")).isOne();
    }

    @Test
    void aBackerAnswersAQuestionOncePerCampaign() {
        assertThat(jdbc.queryForList("""
                SELECT a.attname FROM pg_constraint c
                INNER JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)
                WHERE c.conrelid = 'answers'::regclass AND c.contype = 'p'
                """, String.class))
                .containsExactlyInAnyOrder("backer_id", "campaign_id", "survey_no", "question_no");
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
