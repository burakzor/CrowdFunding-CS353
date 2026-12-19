# Final Report – BE3 sections (wallet, pledge, survey, fulfillment, analytics)

> Draft for the final report. Section numbers follow the course guideline.
> Items marked **[TODO]** must be completed or removed before submission.

## 3.1 Brief System Description – BE3 paragraph

Every member has a virtual wallet with a spendable balance and a held balance. A backer
deposits simulated funds, selects a reward tier and a shipping region, and confirms a pledge.
The pledged amount is held until the campaign's deadline. A scheduled job then settles the
campaign. If the goal was reached, the pledges are collected, the creator is paid minus a 5%
platform fee, and referrers receive 2% of the pledges they referred. Otherwise all pledges are
released. After a campaign is funded, its team sends surveys to the backers of a tier and
tracks the shipments of physical rewards. Backers can report delivery problems, which
administrators review. Analytics pages show campaign totals and referral earnings, and
administrators see platform reports and a reliability score for each creator.

## 3.2 Contribution Statement – Yavuz Selim Kahyaoğlu

**[TODO: check that this matches your own work, and follow the course policy on disclosing AI tools.]**

Responsible for the backend of five features:

- **Wallet:** balances, deposits, active holds, and the operations that hold, collect and release pledge money.
- **Pledge:** pledge validation, pledge confirmation in one transaction, referral validation, the shared pledge release service, the deadline job, and testing of trigger T1.
- **Survey:** survey creation by the campaign team and answers by backers (constraint K3).
- **Fulfillment:** shipments and delivery reports (constraint K5).
- **Analytics:** creator reliability, the admin reports, and campaign and referral summaries.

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

1. Lock the campaign row (`FOR UPDATE`) so it cannot leave LIVE and pledges to it run one at a time. The design used `FOR SHARE`.
2. Lock the tier row (`FOR UPDATE`) so two backers cannot take the last unit.
3. Run the validation query: live campaign, shipping region, minimum amount plus shipping, remaining quantity, not owner or team member, no earlier pledge, sufficient balance.
4. Insert the pledge (trigger T1 runs here) and the referral.
5. Move the amount from `balance` to `held_balance`.
6. Unlock the stretch goals that were reached.

### Deadline processing

A job runs every minute and settles each overdue campaign in its own transaction, so one failure
does not stop the others.

### Challenges and solutions

| Challenge | Solution |
|---|---|
| A pledge that starts just before the deadline can commit while the job is already deciding the outcome. | The job locks the campaign row first and computes the total after the lock. |
| Two backers can try to take the last unit of a tier. | The tier row is locked before the remaining quantity is checked. A test with two parallel transactions confirms that only one succeeds. |
| Deadline processing and campaign suspension both release pledges. | One shared service method releases them. |
| Two simultaneous pledges could reach a stretch goal together without either one seeing the other's amount, so the goal stayed locked. | The campaign row is locked with `FOR UPDATE` instead of `FOR SHARE`. A test with two parallel transactions covers this case. |
| A creator who never created shipments looked reliable. | The late delivery rate starts from the collected pledges, not from the shipments. |
| The job could pay the same campaign twice. | Only a campaign that is still LIVE can be locked and settled; a second run finds nothing to do. |
| The design's validation query accepted a region that does not exist when a tier had only digital items. | The query now joins `ShippingRegion`. |

### Testing

The BE3 features have 96 automated tests that run on PostgreSQL with the seed data, together with
the real campaign feature. They cover each validation rule, trigger T1, constraint K3, parallel
pledges, the admin reports, and the wallet balances after a campaign is collected or released.

## 3.6 Advanced Database Features – BE3 part

### Report 1: Creator reliability and late delivery rates (administrator)

There is one row per creator, with the least reliable first. The score is
`success % − late delivery % − confirmed report %`, with a minimum of 0. The success rate is
measured over the campaigns that ended, including suspended ones. The other two percentages are
measured over the physical rewards that are finished or overdue, so a creator who never ships is
also counted. Only RESOLVED reports count. A creator without an ended campaign has no score.

```sql
WITH campaign_stats AS (
    SELECT creator_id, COUNT(*) AS ended_campaigns,
           COUNT(*) FILTER (WHERE status = 'SUCCESSFUL') AS successful_campaigns
    FROM Campaign
    WHERE status IN ('SUCCESSFUL', 'FAILED', 'SUSPENDED')
    GROUP BY creator_id
),
delivery_stats AS (
    SELECT c.creator_id, COUNT(*) AS deliveries,
           COUNT(*) FILTER (WHERE sh.status IN ('LOST', 'RETURNED')
               OR COALESCE(CAST(sh.delivered_at AS DATE), CURRENT_DATE)
                  > e.estimated_delivery) AS late_deliveries
    FROM Pledge p
    INNER JOIN Campaign c ON c.campaign_id = p.campaign_id
    INNER JOIN LATERAL (
        SELECT MAX(s.estimated_delivery_date) AS estimated_delivery
        FROM Includes i
        INNER JOIN Ships s ON s.item_id = i.item_id AND s.region_id = p.region_id
        WHERE i.campaign_id = p.campaign_id AND i.tier_no = p.tier_no) e
        ON e.estimated_delivery IS NOT NULL
    LEFT OUTER JOIN Shipment sh ON sh.backer_id = p.backer_id AND sh.campaign_id = p.campaign_id
    WHERE p.status = 'CAPTURED'
      AND (sh.status IN ('DELIVERED', 'LOST', 'RETURNED') OR e.estimated_delivery < CURRENT_DATE)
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
       COALESCE(cs.ended_campaigns, 0) AS ended_campaigns,
       COALESCE(cs.successful_campaigns, 0) AS successful_campaigns,
       ROUND(100.0 * cs.successful_campaigns / cs.ended_campaigns, 1) AS success_rate,
       COALESCE(ds.deliveries, 0) AS deliveries,
       COALESCE(ds.late_deliveries, 0) AS late_deliveries,
       ROUND(100.0 * ds.late_deliveries / ds.deliveries, 1) AS late_rate,
       COALESCE(rs.confirmed_reports, 0) AS confirmed_reports,
       CASE WHEN cs.ended_campaigns IS NOT NULL THEN
           CAST(GREATEST(0, ROUND(100.0 * cs.successful_campaigns / cs.ended_campaigns
               - COALESCE(100.0 * (ds.late_deliveries + COALESCE(rs.confirmed_reports, 0))
                          / ds.deliveries, 0))) AS INT)
       END AS reliability
FROM Creator cr
INNER JOIN Users u ON u.user_id = cr.user_id
LEFT OUTER JOIN campaign_stats cs ON cs.creator_id = cr.user_id
LEFT OUTER JOIN delivery_stats ds ON ds.creator_id = cr.user_id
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

### Report 3: Success rate and average pledge per category (administrator)

A recursive query adds the campaigns of subcategories to their parents. Optional dates limit the
period, and the most successful categories come first.

```sql
WITH RECURSIVE tree AS (
    SELECT category_id AS root_id, category_id
    FROM Category
    UNION ALL
    SELECT t.root_id, child.category_id
    FROM tree t
    INNER JOIN Category child ON child.parent_category_id = t.category_id
),
campaign_stats AS (
    SELECT t.root_id, COUNT(*) AS ended_campaigns,
           COUNT(*) FILTER (WHERE c.status = 'SUCCESSFUL') AS successful_campaigns
    FROM tree t
    INNER JOIN Campaign c ON c.category_id = t.category_id
    WHERE c.status IN ('SUCCESSFUL', 'FAILED', 'SUSPENDED')
      AND (CAST(:from AS DATE) IS NULL OR CAST(c.deadline AS DATE) >= :from)
      AND (CAST(:to AS DATE) IS NULL OR CAST(c.deadline AS DATE) <= :to)
    GROUP BY t.root_id
),
pledge_stats AS (
    SELECT t.root_id, COUNT(*) AS pledge_count, ROUND(AVG(p.amount), 2) AS average_pledge
    FROM tree t
    INNER JOIN Campaign c ON c.category_id = t.category_id
    INNER JOIN Pledge p ON p.campaign_id = c.campaign_id
    WHERE (CAST(:from AS DATE) IS NULL OR CAST(p.pledge_date AS DATE) >= :from)
      AND (CAST(:to AS DATE) IS NULL OR CAST(p.pledge_date AS DATE) <= :to)
    GROUP BY t.root_id
)
SELECT cat.category_id, cat.name AS category_name, parent.name AS parent_name,
       COALESCE(cs.ended_campaigns, 0) AS ended_campaigns,
       COALESCE(cs.successful_campaigns, 0) AS successful_campaigns,
       ROUND(100.0 * cs.successful_campaigns / cs.ended_campaigns, 1) AS success_rate,
       COALESCE(ps.pledge_count, 0) AS pledge_count, ps.average_pledge
FROM Category cat
LEFT OUTER JOIN Category parent ON parent.category_id = cat.parent_category_id
LEFT OUTER JOIN campaign_stats cs ON cs.root_id = cat.category_id
LEFT OUTER JOIN pledge_stats ps ON ps.root_id = cat.category_id
ORDER BY success_rate DESC NULLS LAST, ended_campaigns DESC, cat.name;
```

### Report 4: Top creators (administrator)

Creators are ranked by the money collected in an optional period.

```sql
SELECT c.creator_id, u.user_name AS creator_name, COUNT(*) AS funded_campaigns,
       SUM(b.backer_count) AS backer_count, SUM(po.gross_amount) AS raised
FROM Payout po
INNER JOIN Campaign c ON c.campaign_id = po.campaign_id
INNER JOIN Users u ON u.user_id = c.creator_id
INNER JOIN CampaignProgress b ON b.campaign_id = c.campaign_id
WHERE (CAST(:from AS DATE) IS NULL OR CAST(po.payout_date AS DATE) >= :from)
  AND (CAST(:to AS DATE) IS NULL OR CAST(po.payout_date AS DATE) <= :to)
GROUP BY c.creator_id, u.user_name
ORDER BY raised DESC, u.user_name
LIMIT :limit;
```

### Report 5: Top referrers (administrator)

Members are ranked by the amount of the pledges they referred. Refunded pledges do not count.

```sql
SELECT r.referrer_id, u.user_name AS referrer_name, COUNT(*) AS referred_pledges,
       SUM(p.amount) AS referred_amount,
       COALESCE(SUM(ROUND(p.amount * :referralRate, 2))
                FILTER (WHERE r.status = 'CREDITED'), 0) AS earned_credit
FROM Referral r
INNER JOIN Pledge p ON p.backer_id = r.backer_id AND p.campaign_id = r.campaign_id
INNER JOIN Users u ON u.user_id = r.referrer_id
WHERE p.status IN ('HELD', 'CAPTURED')
  AND (CAST(:from AS DATE) IS NULL OR CAST(r.referral_date AS DATE) >= :from)
  AND (CAST(:to AS DATE) IS NULL OR CAST(r.referral_date AS DATE) <= :to)
GROUP BY r.referrer_id, u.user_name
ORDER BY referred_amount DESC, u.user_name
LIMIT :limit;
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
3. Once the pledge is collected, the download links of its digital items are shown.

**Answer a survey** – *[Screenshot: survey form]*
1. Open a collected pledge that has a survey.
2. Answer every question and submit. Answers can be changed until the due date.

**Track a shipment and report a problem** – *[Screenshots: shipment panel, report form]*
1. Open a collected pledge to see the carrier, tracking number and status.
2. If there is a problem, describe it under "Problem with your reward?" and send it. A reward can be reported
   once, after its estimated delivery date has passed or if it was lost or returned.
3. A notification arrives when an administrator decides.

### Creator and campaign team

**Send a survey** – *[Screenshots: survey form, survey table, answers]*
1. Open Account → Campaigns and select a funded campaign.
2. Create a survey: title, reward tier, due date and questions with their answer types.
3. The table shows how many backers have answered.

**Ship rewards** – *[Screenshot: shipments table]*
1. Create the shipments of the funded campaign.
2. Enter the carrier and tracking number and mark a package as shipped.
3. Mark it as delivered, lost or returned. Late shipments are highlighted.

**View campaign results (owner only)** – *[Screenshot: payout tiles and campaign analytics]*
1. Select a campaign to see its totals per tier and per day.
2. For a funded campaign, the collected amount, platform fee and payout are shown.

### Administrator

**Handle delivery reports** – *[Screenshots: report list, report detail]*
1. Open Delivery reports and filter by status.
2. Open a report to see its description and shipment.
3. Move it to In review, then resolve or reject it with an optional note. The backer is notified.

**Review creator reliability** – *[Screenshot: delivery record table]*
1. On the same page, see each creator's success rate, late delivery rate, confirmed reports and score.

**View platform reports** – *[Screenshot: admin reports]* **[TODO: needs a frontend page.]**
1. See the overall success rate, average pledge and late delivery rate.
2. Choose a period to see the results per category, the top creators and the top referrers.
