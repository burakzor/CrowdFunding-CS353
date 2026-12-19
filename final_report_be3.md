# Final Report – BE3 sections (wallet, pledge, survey, fulfillment, analytics)

> Draft for the final report. Section numbers follow the course guideline.
> Items marked **[TODO]** must be completed or removed before submission.

## 3.1 Brief System Description – BE3 paragraph

Every member has a virtual wallet with a spendable balance and a held balance. A backer
deposits simulated funds, selects a reward tier and a shipping region, and confirms a pledge.
The pledged amount is held until the campaign's deadline. A scheduled job then settles the
campaign. If the goal was reached, the pledges are collected, the creator is paid minus a 5%
platform fee, and referrers receive 2% of the pledges they referred. Otherwise all pledges are
released. After a campaign is funded, its owner sends surveys to the backers of a tier and
tracks the shipments of physical rewards. Backers can report delivery problems, which
administrators review. Analytics pages show campaign totals, referral earnings and a
reliability score for each creator.

## 3.2 Contribution Statement – Yavuz Selim Kahyaoğlu

**[TODO: check that this matches your own work, and follow the course policy on disclosing AI tools.]**

Responsible for the backend of five features:

- **Wallet:** balances, deposits, active holds, and the operations that hold, collect and release pledge money.
- **Pledge:** pledge validation, pledge confirmation in one transaction, referral validation, the shared pledge release service, the deadline job, and testing of trigger T1.
- **Survey:** survey creation by the campaign owner and answers by backers (constraint K3).
- **Fulfillment:** shipments and delivery reports (constraint K5).
- **Analytics:** creator reliability, campaign and referral reports.

## 3.3 Final E/R Diagram – changes in the BE3 part

No entity or relationship of the BE3 part changed after the Design Report. The following rules
were tightened in the tables:

| Table | Change | Reason |
|---|---|---|
| Shipment | Added `chk_shipment_sent` | A package that has left must have a ship date and an address. |
| Shipment | Address columns have the same sizes as in Backer | The address is copied from Backer, so it must always fit. |
| DeliveryReport | Added `chk_report_admin_status` | An administrator is recorded as soon as a report leaves OPEN. |
| All date-time columns | `TIMESTAMP` became `TIMESTAMPTZ` | Deadlines must not depend on the server's time zone. |

## 3.4 Final Table Schemas – BE3 tables

Primary keys are in bold.

- **Wallet**(**wallet_id**, member_id, balance, held_balance, created_at)
  - FK: member_id → Member(user_id). Unique: member_id
- **Pledge**(**backer_id**, **campaign_id**, tier_no, region_id, amount, pledge_date, status)
  - FK: backer_id → Backer(user_id); campaign_id → Campaign(campaign_id); (campaign_id, tier_no) → RewardTier(campaign_id, tier_no); region_id → ShippingRegion(region_id)
  - Unique: (backer_id, campaign_id, tier_no)
- **Referral**(**backer_id**, **campaign_id**, referrer_id, referral_date, status)
  - FK: (backer_id, campaign_id) → Pledge(backer_id, campaign_id); referrer_id → Member(user_id)
- **Payout**(**payout_id**, campaign_id, gross_amount, platform_fee, payout_date)
  - FK: campaign_id → Campaign(campaign_id). Unique: campaign_id
- **Survey**(**campaign_id**, **tier_no**, **survey_no**, title, created_at, due_date)
  - FK: (campaign_id, tier_no) → RewardTier(campaign_id, tier_no)
- **SurveyQuestion**(**campaign_id**, **tier_no**, **survey_no**, **question_no**, question_text, question_type)
  - FK: (campaign_id, tier_no, survey_no) → Survey(campaign_id, tier_no, survey_no)
- **Answers**(**backer_id**, **campaign_id**, **tier_no**, **survey_no**, **question_no**, answer_text)
  - FK: (backer_id, campaign_id, tier_no) → Pledge(backer_id, campaign_id, tier_no); (campaign_id, tier_no, survey_no, question_no) → SurveyQuestion(campaign_id, tier_no, survey_no, question_no)
- **Shipment**(**shipment_id**, backer_id, campaign_id, carrier, tracking_no, ship_date, delivered_at, status, street, city, postal_code, country)
  - FK: (backer_id, campaign_id) → Pledge(backer_id, campaign_id). Unique: (backer_id, campaign_id)
- **DeliveryReport**(**report_id**, backer_id, campaign_id, description, report_date, status, resolution_note, admin_id, handled_date)
  - FK: (backer_id, campaign_id) → Pledge(backer_id, campaign_id); admin_id → Admin(user_id). Unique: (backer_id, campaign_id)

## 3.5 Implementation Details – BE3 part

### Database access

The features are written in Java 21 with Spring Boot and run raw SQL on PostgreSQL through
`NamedParameterJdbcTemplate`; no ORM is used. SQL is kept in repository classes, and values are
bound as named parameters, which prevents SQL injection. Statements that belong together run in
one `@Transactional` service method. The wallet methods that move pledge money refuse to run
outside an existing transaction, so a money transfer cannot be half finished.

### Pledge confirmation

One transaction performs these steps:

1. Lock the campaign row (`FOR SHARE`) so it cannot leave LIVE.
2. Lock the tier row (`FOR UPDATE`) so two backers cannot take the last unit.
3. Run the validation query: live campaign, shipping region, minimum amount plus shipping, remaining quantity, not owner or team member, no earlier pledge, sufficient balance.
4. Insert the pledge (trigger T1 runs here) and the referral.
5. Move the amount from `balance` to `held_balance`.
6. Unlock the stretch goals that were reached. **[TODO: works after `CampaignGateway` is connected.]**

### Deadline processing

A job runs every minute and settles each overdue campaign in its own transaction, so one failure
does not stop the others. **[TODO: works after `CampaignGateway` is connected.]**

### Challenges and solutions

| Challenge | Solution |
|---|---|
| A pledge that starts just before the deadline can commit while the job is already deciding the outcome. | The job locks the campaign row first and computes the total after the lock. |
| Two backers can try to take the last unit of a tier. | The tier row is locked before the remaining quantity is checked. A test with two parallel transactions confirms that only one succeeds. |
| Deadline processing and campaign suspension both release pledges. | One shared service method does it. It does not depend on the campaign feature, which avoids a circular dependency. |
| The job could pay the same campaign twice. | Only a campaign that is still LIVE can be locked and settled; a second run finds nothing to do. |
| The design's validation query accepted a region that does not exist when a tier had only digital items. | The query now joins `ShippingRegion`. |

### Testing

The BE3 features have 84 automated tests that run on PostgreSQL with the seed data. They cover
each validation rule, trigger T1, constraint K3, parallel pledges, and the wallet balances after
a campaign is collected or released. **[TODO: the campaign service is simulated in these tests; repeat them after it is connected.]**

## 3.6 Advanced Database Features – BE3 part

### Report 1: Creator reliability (administrator)

There is one row per creator, with the least reliable first. The score is
`100 − late delivery % − confirmed report %`, with a minimum of 0. Both percentages are of the
creator's shipments. Only RESOLVED reports count. A creator without shipments has no score.

```sql
WITH shipment_stats AS (
    SELECT c.creator_id, COUNT(*) AS shipments,
           COUNT(*) FILTER (WHERE COALESCE(CAST(sh.delivered_at AS DATE), CURRENT_DATE)
                                  > e.estimated_delivery) AS late_shipments
    FROM Shipment sh
    INNER JOIN Pledge p ON p.backer_id = sh.backer_id AND p.campaign_id = sh.campaign_id
    INNER JOIN Campaign c ON c.campaign_id = sh.campaign_id
    LEFT OUTER JOIN LATERAL (
        SELECT MAX(s.estimated_delivery_date) AS estimated_delivery
        FROM Includes i
        INNER JOIN Ships s ON s.item_id = i.item_id AND s.region_id = p.region_id
        WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no) e ON TRUE
    GROUP BY c.creator_id
),
report_stats AS (
    SELECT c.creator_id, COUNT(*) AS confirmed_reports
    FROM DeliveryReport r
    INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
    WHERE r.status = 'RESOLVED'
    GROUP BY c.creator_id
)
SELECT cr.user_id AS creator_id, u.user_name AS creator_name,
       COALESCE(ss.shipments, 0) AS shipments,
       COALESCE(ss.late_shipments, 0) AS late_shipments,
       ROUND(100.0 * ss.late_shipments / ss.shipments, 1) AS late_rate,
       COALESCE(rs.confirmed_reports, 0) AS confirmed_reports,
       CASE WHEN ss.shipments IS NOT NULL THEN
           CAST(GREATEST(0, ROUND(100 - 100.0 * (ss.late_shipments
               + COALESCE(rs.confirmed_reports, 0)) / ss.shipments)) AS INT)
       END AS reliability
FROM Creator cr
INNER JOIN Users u ON u.user_id = cr.user_id
LEFT OUTER JOIN shipment_stats ss ON ss.creator_id = cr.user_id
LEFT OUTER JOIN report_stats rs ON rs.creator_id = cr.user_id
WHERE CAST(:creatorId AS INT) IS NULL OR cr.user_id = :creatorId
ORDER BY reliability NULLS LAST, u.user_name;
```

### Report 2: Delivery reports with a status filter (administrator)

The administrator filters by status (a NULL parameter shows all) and sees the newest report
first, together with its shipment and whether it is late. Shortened here; the full query also
returns names, dates and tracking details.

```sql
SELECT r.report_id, c.title AS campaign_title, bu.user_name AS backer_name,
       r.description, r.report_date, r.status, sh.status AS shipment_status
FROM DeliveryReport r
INNER JOIN Campaign c ON c.campaign_id = r.campaign_id
INNER JOIN Users bu ON bu.user_id = r.backer_id
LEFT OUTER JOIN Shipment sh ON sh.backer_id = r.backer_id AND sh.campaign_id = r.campaign_id
WHERE CAST(:status AS VARCHAR) IS NULL OR r.status = :status
ORDER BY r.report_date DESC, r.report_id DESC;
```

### View used by BE3: CampaignProgress (V1)

V1 computes the pledged total, backer count, funding percentage and days left of a campaign. BE3
uses it for the active holds on the wallet page, the totals after a pledge, and campaign
analytics. The full SQL belongs in the shared Views section.

### Trigger T1: pledge eligibility

T1 rejects a pledge if the campaign is not live, or if the backer owns it or is in its team. The
backend checks the same rules, but the trigger enforces them even if those checks are skipped.

```sql
CREATE FUNCTION check_pledge_eligibility() RETURNS TRIGGER AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM Campaign
                   WHERE campaign_id = NEW.campaign_id
                     AND status = 'LIVE'
                     AND deadline > CURRENT_TIMESTAMP) THEN
        RAISE EXCEPTION 'Campaign % is not live', NEW.campaign_id
            USING ERRCODE = 'check_violation';
    END IF;
    IF EXISTS (SELECT 1 FROM Campaign
               WHERE campaign_id = NEW.campaign_id
                 AND creator_id = NEW.backer_id)
       OR EXISTS (SELECT 1 FROM TeamMember
                  WHERE campaign_id = NEW.campaign_id
                    AND member_id = NEW.backer_id) THEN
        RAISE EXCEPTION
            'The owner or a team member cannot back their own campaign'
            USING ERRCODE = 'check_violation';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_pledge_eligibility
    BEFORE INSERT ON Pledge
    FOR EACH ROW EXECUTE FUNCTION check_pledge_eligibility();
```

### Constraints

- **K2 – wallet balances never become negative.** `chk_wallet_balance` and `chk_wallet_held_balance` reject any statement that would overdraw a wallet, and the whole transaction is rolled back.
- **K3 – survey answers belong to the pledged tier.** Both foreign keys of Answers share `campaign_id` and `tier_no`: one requires a pledge to that tier, the other a question of a survey of that tier.
- **K5 – one shipment and one delivery report per pledge.** `uq_shipment_pledge` and `uq_report_pledge` ensure each pledge counts only once in the reliability score.

```sql
-- K2
CONSTRAINT chk_wallet_balance CHECK (balance >= 0),
CONSTRAINT chk_wallet_held_balance CHECK (held_balance >= 0)

-- K3
CONSTRAINT fk_answers_pledge FOREIGN KEY (backer_id, campaign_id, tier_no)
    REFERENCES Pledge(backer_id, campaign_id, tier_no)
    ON DELETE CASCADE ON UPDATE CASCADE,
CONSTRAINT fk_answers_question
    FOREIGN KEY (campaign_id, tier_no, survey_no, question_no)
    REFERENCES SurveyQuestion(campaign_id, tier_no, survey_no, question_no)
    ON DELETE CASCADE ON UPDATE CASCADE
```

### Implemented additional functionality: virtual wallet

Members deposit simulated funds and see their spendable balance, held balance and active holds.
A pledge moves money from `balance` to `held_balance`. At the deadline the held money is
collected or returned.

Advanced features that support it:

- **Constraint K2** guarantees that no operation makes a balance negative.
- **View V1** supplies the days left shown next to each active hold.
- **Trigger T1** rolls back an ineligible pledge before its money is held.
- **Complex queries** settle all backers of a campaign in one statement. The query below returns the held money of a campaign that missed its goal:

```sql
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
                    WHERE campaign_id = :campaignId AND status = 'HELD');
```

## 3.7 User Manual – BE3 pages

**[TODO: take the screenshots after the frontend is connected to the API, and check that the steps match the final screens.]**

### Backer

**Add funds to the wallet** – *[Screenshot: wallet page]*
1. Open Account → Wallet.
2. Choose a preset or enter an amount under "Add funds" and confirm.
3. The new balance is shown. Active holds are listed with the campaign and its deadline.

**Back a campaign** – *[Screenshots: pledge page, a failed check, confirmation page]*
1. Open a live campaign and select a reward tier.
2. Choose a shipping region. Only regions the tier ships to can be used.
3. Enter an amount that covers the minimum pledge plus shipping.
4. Review the pledge checks. A failed check explains what to fix.
5. Confirm. The amount is held in the wallet and the confirmation page opens.

**Follow a pledge** – *[Screenshot: My pledges]*
1. Open Account → Pledges and select a pledge.
2. The status is Held, Collected or Released.

**Answer a survey** – *[Screenshot: survey form]*
1. Open a collected pledge that has a survey.
2. Answer every question and submit. Answers can be changed until the due date.

**Track a shipment and report a problem** – *[Screenshots: shipment panel, report form]*
1. Open a collected pledge to see the carrier, tracking number and status.
2. If there is a problem, describe it under "Problem with your reward?" and send it. Each pledge can be reported once.
3. A notification arrives when an administrator decides.

### Creator

**Send a survey** – *[Screenshots: survey form, survey table, answers]*
1. Open Account → Campaigns and select a funded campaign.
2. Create a survey: title, reward tier, due date and questions with their answer types.
3. The table shows how many backers have answered.

**Ship rewards** – *[Screenshot: shipments table]*
1. Create the shipments of the funded campaign.
2. Enter the carrier and tracking number and mark a package as shipped.
3. Mark it as delivered, lost or returned. Late shipments are highlighted.

**View campaign results** – *[Screenshot: payout tiles and campaign analytics]*
1. Select a campaign to see its totals per tier and per day.
2. For a funded campaign, the collected amount, platform fee and payout are shown.

### Administrator

**Handle delivery reports** – *[Screenshots: report list, report detail]*
1. Open Delivery reports and filter by status.
2. Open a report to see its description and shipment.
3. Move it to In review, then resolve or reject it with an optional note. The backer is notified.

**Review creator reliability** – *[Screenshot: delivery record table]*
1. On the same page, see each creator's shipments, late delivery rate, confirmed reports and score.
