-- Demo data. Every account's password is "password123".
-- Run it in one transaction (psql -1): T10 and T11 check the subtypes at commit.
-- Times are relative to now, so live campaigns stay live after a reset.
-- Wallet balances match the pledges below: held_balance = sum of HELD pledges.

-- Users: 1 admin; 2 and 3 are creators; every member is also a backer (R2).
INSERT INTO Users (user_id, full_name, user_name, user_email, password, phone_number) VALUES
    (1, 'Platform Admin', 'admin', 'admin@crowdfund.local',
     '$2a$10$Mt/1q4uYQZyfTH4/DXDBqui5gau.D365VVORnHTk2WNLpvpnscnyS', NULL),
    (2, 'Deniz Arslan', 'deniz', 'deniz@example.com',
     '$2a$10$Mt/1q4uYQZyfTH4/DXDBqui5gau.D365VVORnHTk2WNLpvpnscnyS', '+90 555 000 0002'),
    (3, 'Mert Kaya', 'mert', 'mert@example.com',
     '$2a$10$Mt/1q4uYQZyfTH4/DXDBqui5gau.D365VVORnHTk2WNLpvpnscnyS', '+90 555 000 0003'),
    (4, 'Elif Demir', 'elif', 'elif@example.com',
     '$2a$10$Mt/1q4uYQZyfTH4/DXDBqui5gau.D365VVORnHTk2WNLpvpnscnyS', '+90 555 000 0004'),
    (5, 'Can Yildiz', 'can', 'can@example.com',
     '$2a$10$Mt/1q4uYQZyfTH4/DXDBqui5gau.D365VVORnHTk2WNLpvpnscnyS', NULL),
    (6, 'Zeynep Acar', 'zeynep', 'zeynep@example.com',
     '$2a$10$Mt/1q4uYQZyfTH4/DXDBqui5gau.D365VVORnHTk2WNLpvpnscnyS', NULL);

INSERT INTO Admin (user_id) VALUES (1);
INSERT INTO Member (user_id) VALUES (2), (3), (4), (5), (6);

INSERT INTO Creator (user_id, bio) VALUES
    (2, 'Industrial designer making small gadgets for small desks.'),
    (3, 'Game designer and indie app developer.');

INSERT INTO Backer (user_id, street, city, postal_code, country) VALUES
    (2, NULL, NULL, NULL, NULL),
    (3, NULL, NULL, NULL, NULL),
    (4, 'Ataturk Cd. 12', 'Ankara', '06800', 'Turkey'),
    (5, 'Hauptstrasse 5', 'Berlin', '10115', 'Germany'),
    (6, 'Rue de Rivoli 20', 'Paris', '75001', 'France');

INSERT INTO Category (category_id, name, parent_category_id) VALUES
    (1, 'Technology', NULL),
    (2, 'Gadgets', 1),
    (3, 'Software', 1),
    (4, 'Games', NULL),
    (5, 'Tabletop Games', 4),
    (6, 'Video Games', 4),
    (7, 'Design', NULL),
    (8, 'Product Design', 7);

INSERT INTO ShippingRegion (region_id, region_name) VALUES
    (1, 'Turkey'),
    (2, 'Europe'),
    (3, 'North America'),
    (4, 'Rest of World');

-- Campaigns: 1 and 2 are live, 3 is a draft, 4 waits for review, 5 ended successfully.
INSERT INTO Campaign (campaign_id, creator_id, category_id, admin_id, title, description,
                      funding_goal, start_date, deadline, status, created_at,
                      decision, review_date, reason) VALUES
    (1, 2, 2, 1, 'Lumo Smart Desk Lamp',
     'A dimmable desk lamp that follows your daylight rhythm.',
     10000.00, CURRENT_TIMESTAMP - INTERVAL '5 days', CURRENT_TIMESTAMP + INTERVAL '20 days',
     'LIVE', CURRENT_TIMESTAMP - INTERVAL '8 days',
     'APPROVED', CURRENT_TIMESTAMP - INTERVAL '5 days', NULL),
    (2, 3, 5, 1, 'Dungeon Delvers Board Game',
     'A cooperative dungeon crawler for 1 to 4 players.',
     450.00, CURRENT_TIMESTAMP - INTERVAL '10 days', CURRENT_TIMESTAMP + INTERVAL '3 days',
     'LIVE', CURRENT_TIMESTAMP - INTERVAL '12 days',
     'APPROVED', CURRENT_TIMESTAMP - INTERVAL '10 days', NULL),
    (3, 2, 2, NULL, 'Pocket Synth',
     'A credit-card sized synthesizer.',
     8000.00, NULL, NULL,
     'DRAFT', CURRENT_TIMESTAMP - INTERVAL '1 day',
     NULL, NULL, NULL),
    (4, 3, 8, NULL, 'Minimal Wallet',
     'A slim aluminium wallet for six cards.',
     1500.00, NULL, CURRENT_TIMESTAMP + INTERVAL '40 days',
     'PENDING_REVIEW', CURRENT_TIMESTAMP - INTERVAL '2 days',
     NULL, NULL, NULL),
    (5, 3, 3, 1, 'Focus Timer App',
     'A distraction-free focus timer for desktop and mobile.',
     300.00, CURRENT_TIMESTAMP - INTERVAL '60 days', CURRENT_TIMESTAMP - INTERVAL '30 days',
     'SUCCESSFUL', CURRENT_TIMESTAMP - INTERVAL '65 days',
     'APPROVED', CURRENT_TIMESTAMP - INTERVAL '60 days', NULL);

INSERT INTO StretchGoal (campaign_id, goal_no, description, target_amount, unlocked_at) VALUES
    (1, 1, 'Wireless charging base', 15000.00, NULL),
    (1, 2, 'Second color option', 20000.00, NULL),
    (2, 1, 'Extra hero miniatures', 500.00, CURRENT_TIMESTAMP - INTERVAL '2 days'),
    (2, 2, 'Expansion map', 3000.00, NULL);

INSERT INTO TeamMember (campaign_id, member_id, role, joined_date) VALUES
    (1, 3, 'DESIGNER', CURRENT_TIMESTAMP - INTERVAL '7 days');

INSERT INTO RewardTier (campaign_id, tier_no, title, description, min_amount, quantity_limit) VALUES
    (1, 1, 'Early Bird', 'One Lumo lamp at a lower price, plus the wallpaper pack.', 50.00, 100),
    (1, 2, 'Digital Supporter', 'The wallpaper pack and our thanks.', 10.00, NULL),
    (2, 1, 'Base Game', 'The boxed game.', 40.00, 50),
    (2, 2, 'Print and Play', 'Print the game at home.', 15.00, NULL),
    (4, 1, 'Single Wallet', 'One aluminium wallet.', 30.00, 200),
    (5, 1, 'Supporter', 'Lifetime license and two sticker packs.', 25.00, NULL);

INSERT INTO RewardItem (item_id, campaign_id, name, description) VALUES
    (1, 1, 'Lumo Lamp', 'The lamp with a USB-C cable.'),
    (2, 1, 'Wallpaper Pack', 'Ten desktop wallpapers.'),
    (3, 2, 'Dungeon Delvers Box', 'Board, cards and miniatures.'),
    (4, 2, 'Print and Play PDF', 'Printable version of the game.'),
    (5, 5, 'Lifetime License', 'License key for all platforms.'),
    (6, 5, 'Sticker Pack', 'Five vinyl stickers.'),
    (7, 4, 'Aluminium Wallet', 'Holds six cards.');

INSERT INTO PhysicalItem (item_id, weight) VALUES
    (1, 1.20),
    (3, 2.50),
    (6, 0.10),
    (7, 0.08);

INSERT INTO DigitalItem (item_id, link) VALUES
    (2, 'https://example.com/downloads/lumo-wallpapers'),
    (4, 'https://example.com/downloads/dungeon-delvers-pnp'),
    (5, 'https://example.com/downloads/focus-timer');

INSERT INTO Includes (campaign_id, tier_no, item_id, quantity) VALUES
    (1, 1, 1, 1),
    (1, 1, 2, 1),
    (1, 2, 2, 1),
    (2, 1, 3, 1),
    (2, 2, 4, 1),
    (4, 1, 7, 1),
    (5, 1, 5, 1),
    (5, 1, 6, 2);

INSERT INTO Ships (item_id, region_id, cost, estimated_delivery_date) VALUES
    (1, 1, 5.00, CURRENT_DATE + 60),
    (1, 2, 15.00, CURRENT_DATE + 70),
    (1, 3, 25.00, CURRENT_DATE + 80),
    (3, 1, 8.00, CURRENT_DATE + 45),
    (3, 2, 20.00, CURRENT_DATE + 55),
    (6, 1, 1.00, CURRENT_DATE - 10),
    (6, 2, 2.00, CURRENT_DATE - 10),
    (7, 1, 3.00, CURRENT_DATE + 90),
    (7, 2, 6.00, CURRENT_DATE + 100);

-- Pledges to live campaigns go through trigger T1.
INSERT INTO Pledge (backer_id, campaign_id, tier_no, region_id, amount, pledge_date, status) VALUES
    (4, 1, 1, 1, 55.00, CURRENT_TIMESTAMP - INTERVAL '3 days', 'HELD'),
    (5, 1, 2, 2, 10.00, CURRENT_TIMESTAMP - INTERVAL '2 days', 'HELD'),
    (6, 1, 1, 2, 65.00, CURRENT_TIMESTAMP - INTERVAL '1 day', 'HELD'),
    (4, 2, 1, 1, 48.00, CURRENT_TIMESTAMP - INTERVAL '6 days', 'HELD'),
    (2, 2, 2, 1, 15.00, CURRENT_TIMESTAMP - INTERVAL '5 days', 'HELD'),
    (6, 2, 1, 2, 500.00, CURRENT_TIMESTAMP - INTERVAL '2 days', 'HELD');

-- Campaign 5 has already ended, so T1 would reject its pledges: switch it off meanwhile.
ALTER TABLE Pledge DISABLE TRIGGER trg_pledge_eligibility;

INSERT INTO Pledge (backer_id, campaign_id, tier_no, region_id, amount, pledge_date, status) VALUES
    (4, 5, 1, 1, 200.00, CURRENT_TIMESTAMP - INTERVAL '50 days', 'CAPTURED'),
    (6, 5, 1, 2, 150.00, CURRENT_TIMESTAMP - INTERVAL '45 days', 'CAPTURED');

ALTER TABLE Pledge ENABLE TRIGGER trg_pledge_eligibility;

INSERT INTO Referral (backer_id, campaign_id, referrer_id, referral_date, status) VALUES
    (4, 2, 5, CURRENT_TIMESTAMP - INTERVAL '6 days', 'CONFIRMED'),
    (6, 5, 2, CURRENT_TIMESTAMP - INTERVAL '45 days', 'CREDITED');

-- Can joined after referring Elif, so the referral stays but earns no credit.
INSERT INTO TeamMember (campaign_id, member_id, role, joined_date) VALUES
    (2, 5, 'MANAGER', CURRENT_TIMESTAMP - INTERVAL '5 days');

-- Campaign 5: 350.00 collected, 5% platform fee.
INSERT INTO Payout (campaign_id, gross_amount, platform_fee, payout_date) VALUES
    (5, 350.00, 17.50, CURRENT_TIMESTAMP - INTERVAL '30 days');

-- Shipments of campaign 5: Elif's arrived on time; Zeynep's is late.
INSERT INTO Shipment (backer_id, campaign_id, carrier, tracking_no, ship_date, delivered_at,
                      status, street, city, postal_code, country) VALUES
    (4, 5, 'PTT Kargo', 'PTT123456789', CURRENT_DATE - 20, CURRENT_TIMESTAMP - INTERVAL '12 days',
     'DELIVERED', 'Ataturk Cd. 12', 'Ankara', '06800', 'Turkey'),
    (6, 5, 'DHL', 'DHL987654321', CURRENT_DATE - 20, NULL,
     'SHIPPED', 'Rue de Rivoli 20', 'Paris', '75001', 'France');

INSERT INTO DeliveryReport (backer_id, campaign_id, description, report_date, status) VALUES
    (6, 5, 'My sticker packs have not arrived yet.', CURRENT_TIMESTAMP - INTERVAL '3 days', 'OPEN');

INSERT INTO Survey (campaign_id, tier_no, survey_no, title, created_at, due_date) VALUES
    (5, 1, 1, 'Sticker preferences',
     CURRENT_TIMESTAMP - INTERVAL '29 days', CURRENT_TIMESTAMP - INTERVAL '20 days');

INSERT INTO SurveyQuestion (campaign_id, tier_no, survey_no, question_no, question_text, question_type) VALUES
    (5, 1, 1, 1, 'Which sticker color do you prefer?', 'SHORT_TEXT'),
    (5, 1, 1, 2, 'Do you want your name in the credits?', 'YES_NO');

-- The survey is already closed, so T18 would reject its answers: switch it off meanwhile.
ALTER TABLE Answers DISABLE TRIGGER trg_answer_survey_open;

INSERT INTO Answers (backer_id, campaign_id, tier_no, survey_no, question_no, answer_text) VALUES
    (4, 5, 1, 1, 1, 'Blue'),
    (4, 5, 1, 1, 2, 'Yes'),
    (6, 5, 1, 1, 1, 'Black');

ALTER TABLE Answers ENABLE TRIGGER trg_answer_survey_open;

INSERT INTO Comment (comment_id, user_id, campaign_id, parent_comment_id, content, posted_at) VALUES
    (1, 4, 1, NULL, 'Does the lamp work with a USB-C power bank?', CURRENT_TIMESTAMP - INTERVAL '2 days'),
    (2, 2, 1, 1, 'Yes, any 20W USB-C power bank works.', CURRENT_TIMESTAMP - INTERVAL '1 day'),
    (3, 6, 2, NULL, 'Will there be a solo mode?', CURRENT_TIMESTAMP - INTERVAL '4 days'),
    (4, 5, 2, 3, 'Yes, the solo rules are in the box.', CURRENT_TIMESTAMP - INTERVAL '3 days');

-- Comment 1 is addressed to the lamp designer.
INSERT INTO Tags (comment_id, member_id) VALUES (1, 3);

INSERT INTO Wallet (member_id, balance, held_balance) VALUES
    (2, 488.00, 15.00),   -- 500 deposit - 15 pledge + 3 referral credit
    (3, 432.50, 0.00),    -- 100 deposit + 332.50 payout of campaign 5
    (4, 697.00, 103.00),  -- 1000 deposit - 200 captured - 55 - 48 held
    (5, 290.00, 10.00),   -- 300 deposit - 10 held
    (6, 1285.00, 565.00); -- 2000 deposit - 150 captured - 65 - 500 held

INSERT INTO Follows (backer_id, creator_id, followed_since) VALUES
    (4, 2, CURRENT_TIMESTAMP - INTERVAL '20 days'),
    (4, 3, CURRENT_TIMESTAMP - INTERVAL '15 days'),
    (5, 2, CURRENT_TIMESTAMP - INTERVAL '10 days'),
    (6, 3, CURRENT_TIMESTAMP - INTERVAL '40 days');

INSERT INTO SetReminder (backer_id, campaign_id, hours_before) VALUES
    (4, 2, 24),
    (6, 1, 48);

INSERT INTO Notification (member_id, campaign_id, type, message, created_at, is_read) VALUES
    (2, 1, 'CAMPAIGN_APPROVED', 'Lumo Smart Desk Lamp was approved and is now live.',
     CURRENT_TIMESTAMP - INTERVAL '5 days', TRUE),
    (4, 1, 'NEW_CAMPAIGN', 'deniz launched a new campaign: Lumo Smart Desk Lamp',
     CURRENT_TIMESTAMP - INTERVAL '5 days', TRUE),
    (5, 1, 'NEW_CAMPAIGN', 'deniz launched a new campaign: Lumo Smart Desk Lamp',
     CURRENT_TIMESTAMP - INTERVAL '5 days', FALSE),
    (3, 1, 'ADDED_TO_TEAM', 'You were added to the team of Lumo Smart Desk Lamp as DESIGNER.',
     CURRENT_TIMESTAMP - INTERVAL '7 days', TRUE),
    (3, 1, 'TAGGED_IN_COMMENT', 'elif tagged you in a comment on Lumo Smart Desk Lamp.',
     CURRENT_TIMESTAMP - INTERVAL '2 days', FALSE),
    (4, 5, 'CAMPAIGN_FUNDED', 'Focus Timer App reached its goal. Your pledge was collected.',
     CURRENT_TIMESTAMP - INTERVAL '30 days', TRUE),
    (6, 5, 'CAMPAIGN_FUNDED', 'Focus Timer App reached its goal. Your pledge was collected.',
     CURRENT_TIMESTAMP - INTERVAL '30 days', FALSE),
    (3, 5, 'CAMPAIGN_FUNDED', 'Focus Timer App reached its goal. The payout was sent to the creator.',
     CURRENT_TIMESTAMP - INTERVAL '30 days', TRUE);

-- Explicit ids above do not advance the SERIAL sequences.
SELECT setval(pg_get_serial_sequence('users', 'user_id'), (SELECT MAX(user_id) FROM Users));
SELECT setval(pg_get_serial_sequence('category', 'category_id'), (SELECT MAX(category_id) FROM Category));
SELECT setval(pg_get_serial_sequence('shippingregion', 'region_id'), (SELECT MAX(region_id) FROM ShippingRegion));
SELECT setval(pg_get_serial_sequence('campaign', 'campaign_id'), (SELECT MAX(campaign_id) FROM Campaign));
SELECT setval(pg_get_serial_sequence('rewarditem', 'item_id'), (SELECT MAX(item_id) FROM RewardItem));
SELECT setval(pg_get_serial_sequence('comment', 'comment_id'), (SELECT MAX(comment_id) FROM Comment));
