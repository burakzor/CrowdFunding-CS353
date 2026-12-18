/**
 * Design sample data for the Start a campaign draft ("Pocket Loom"). Replace with `basicFetch`
 * fetchers/mutations in `_lib/api.ts` once the backend exposes the campaign draft endpoints.
 */
import type { DraftRewardTier, DraftStretchGoal, DraftTeamMember, TeamRole } from './types';

export const SAMPLE_DRAFT = {
  title: 'Pocket Loom — Travel Weaving Kit',
  description:
    'A palm-sized wooden loom with a magnetic warp bar, so you can weave on trains, in parks and on long flights. Every kit ships with yarn from a family mill in Denizli.',
  category: 'Food & Craft › Crafts',
  goal: '25000',
  startDate: '2026-12-21',
  deadline: '2027-02-04',
};

export const CATEGORY_OPTIONS = [
  'Design',
  'Design › Product design',
  'Food & Craft › Crafts',
  'Games › Tabletop',
  'Publishing › Photo books',
];

const LOOM: DraftRewardTier['items'][number] = {
  name: 'Pocket Loom (beech)',
  type: 'Physical',
  quantity: 1,
  spec: '0.25 kg',
  shipping: [6, 11, 18],
};

const YARN: DraftRewardTier['items'][number] = {
  name: 'Yarn set, 6 colours',
  type: 'Physical',
  quantity: 1,
  spec: '0.15 kg',
  shipping: [2, 3, 4],
};

const PATTERNS: DraftRewardTier['items'][number] = {
  name: 'Weaving patterns (PDF)',
  type: 'Digital',
  quantity: 1,
  spec: 'seedline.app/files/loom-patterns',
  shipping: null,
};

export const SAMPLE_DRAFT_TIERS: DraftRewardTier[] = [
  {
    number: 1,
    title: 'Pattern Pack',
    minPledge: 12,
    limit: null,
    note: 'Digital only — no shipping cost, ships everywhere.',
    items: [PATTERNS],
  },
  {
    number: 2,
    title: 'Pocket Loom',
    minPledge: 45,
    limit: 400,
    note: 'Ships to Türkiye, Europe and North America — every physical item must ship to a region.',
    items: [LOOM, YARN, PATTERNS],
  },
  {
    number: 3,
    title: 'Mill Bundle',
    minPledge: 85,
    limit: 150,
    note: 'Shipping = sum of item cost × quantity: $14 to Türkiye, $25 to Europe, $40 to North America.',
    items: [LOOM, { ...YARN, quantity: 4 }],
  },
];

export const SAMPLE_STRETCH_GOALS: DraftStretchGoal[] = [
  { target: 30000, reward: 'A second yarn colour in every kit.' },
  { target: 40000, reward: 'Hand-carved oak shuttle added to Mill Bundle.' },
];

export const SAMPLE_TEAM: DraftTeamMember[] = [
  { name: 'Talha Berktan', role: 'Owner', initials: 'TB', tone: 'ink' },
  { name: 'Ege Koyuncu', role: 'Marketer', initials: 'EK', tone: 'sand' },
];

export const TEAM_ROLES: TeamRole[] = ['MANAGER', 'DESIGNER', 'ENGINEER', 'MARKETER', 'DEVELOPER', 'OTHER'];
