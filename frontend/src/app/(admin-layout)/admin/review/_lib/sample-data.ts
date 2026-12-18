/**
 * Design sample data for the review queue. Replace with `basicFetch` fetchers in
 * `_lib/api.ts` once the backend exposes the admin review endpoints.
 */
import type { ReviewCampaign, ReviewStats } from './types';

/** Counts before any decision in the queue below is made. */
export const SAMPLE_REVIEW_STATS: ReviewStats = {
  approvedThisWeek: 6,
  rejectedThisWeek: 2,
  liveCampaigns: 42,
};

export const SAMPLE_REVIEW_QUEUE: ReviewCampaign[] = [
  {
    id: 'loom',
    title: 'Pocket Loom — Travel Weaving Kit',
    creator: 'Talha Berktan',
    category: 'Food & Craft › Crafts',
    submittedOn: 'Dec 16',
    goal: '$25,000',
    runs: 'Dec 21 – Feb 4 · 45 days',
    rewardTiers: '3 tiers · 3 items',
    team: '2 members',
    description:
      'A palm-sized wooden loom with a magnetic warp bar, so you can weave on trains, in parks and on long flights.',
    checks: [
      { passed: true, text: 'Deadline is within 60 days of the start' },
      { passed: true, text: 'Every physical item ships to at least one region' },
      { passed: true, text: 'Stretch goals are above the funding goal' },
      { passed: true, text: 'Creator account is active' },
    ],
  },
  {
    id: 'tide',
    title: 'Tidewater — Solar Lantern',
    creator: 'Northbeam Labs',
    category: 'Technology › Gadgets',
    submittedOn: 'Dec 15',
    goal: '$60,000',
    runs: 'Jan 5 – Mar 20 · 74 days',
    rewardTiers: '4 tiers · 6 items',
    team: '3 members',
    description: 'A collapsible solar lantern that charges a phone and floats.',
    checks: [
      { passed: false, text: 'Runs 74 days — longer than the 60-day limit' },
      { passed: true, text: 'Every physical item ships to at least one region' },
      { passed: true, text: 'Stretch goals are above the funding goal' },
      { passed: true, text: 'Creator account is active' },
    ],
  },
  {
    id: 'quiet',
    title: 'The Quiet Hours — Short Film',
    creator: 'Selin Arda',
    category: 'Film & Video',
    submittedOn: 'Dec 14',
    goal: '$15,000',
    runs: 'Dec 20 – Jan 31 · 42 days',
    rewardTiers: '3 tiers · 4 items',
    team: '4 members',
    description: 'A 20-minute film about night-shift workers in İzmir.',
    checks: [
      { passed: true, text: 'Deadline is within 60 days of the start' },
      { passed: true, text: 'Digital-only tiers ship everywhere' },
      { passed: true, text: 'Stretch goals are above the funding goal' },
      { passed: true, text: 'Creator account is active' },
    ],
  },
  {
    id: 'brick',
    title: 'Brickline — Modular Planter',
    creator: 'Kiln & Moss',
    category: 'Design › Home & living',
    submittedOn: 'Dec 12',
    goal: '$9,000',
    runs: 'Jan 2 – Feb 15 · 44 days',
    rewardTiers: '2 tiers · 2 items',
    team: '1 member',
    description: 'Stackable stoneware planters that lock together without glue.',
    checks: [
      { passed: true, text: 'Deadline is within 60 days of the start' },
      { passed: false, text: 'Stoneware planter has no shipping region' },
      { passed: true, text: 'Stretch goals are above the funding goal' },
      { passed: true, text: 'Creator account is active' },
    ],
  },
];
