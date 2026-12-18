import { findSampleCampaign, SAMPLE_CAMPAIGNS } from '@/lib/sample-data/campaigns';

import type { CampaignDetail, Region, RewardTier, StretchGoal, TeamMember } from './types';

/*
 * Design sample data for the campaign domain (detail, Q&A, pledge flow).
 * The backend has no endpoints yet. Replace this file with `_lib/api.ts`
 * fetchers built on `basicFetch` once it does.
 *
 * Only Lumen has full content in the design; the other sample campaigns reuse
 * Lumen's reward tiers, stretch goals and team so every card opens a page.
 */

export const REGIONS: Region[] = [
  { code: 'tr', name: 'Türkiye' },
  { code: 'eu', name: 'Europe' },
  { code: 'na', name: 'North America' },
  { code: 'ap', name: 'Asia-Pacific' },
];

const LUMEN_TIERS: RewardTier[] = [
  {
    id: 'digital-supporter',
    name: 'Digital Supporter',
    minPledge: 15,
    limit: 0,
    remaining: 0,
    backers: 96,
    estimatedDelivery: 'Dec 2026',
    digitalOnly: true,
    popular: false,
    items: [
      { qty: 1, name: 'Design files & assembly guide', kind: 'Digital' },
      { qty: 1, name: 'Name in the backer credits', kind: 'Digital' },
    ],
    shipping: {},
  },
  {
    id: 'early-bird-lamp',
    name: 'Early Bird Lamp',
    minPledge: 79,
    limit: 300,
    remaining: 0,
    backers: 300,
    estimatedDelivery: 'Mar 2027',
    digitalOnly: false,
    popular: false,
    items: [
      { qty: 1, name: 'Lumen lamp (Graphite)', kind: 'Physical' },
      { qty: 1, name: 'Assembly guide', kind: 'Digital' },
    ],
    shipping: { tr: 8, eu: 14, na: 22 },
  },
  {
    id: 'lumen-lamp',
    name: 'Lumen Lamp',
    minPledge: 89,
    limit: 500,
    remaining: 214,
    backers: 286,
    estimatedDelivery: 'Mar 2027',
    digitalOnly: false,
    popular: true,
    items: [
      { qty: 1, name: 'Lumen lamp (Graphite)', kind: 'Physical' },
      { qty: 1, name: 'Walnut base', kind: 'Physical' },
      { qty: 1, name: 'Assembly guide', kind: 'Digital' },
    ],
    shipping: { tr: 8, eu: 14, na: 22 },
  },
  {
    id: 'workshop-kit',
    name: 'Workshop Kit',
    minPledge: 59,
    limit: 200,
    remaining: 120,
    backers: 80,
    estimatedDelivery: 'Feb 2027',
    digitalOnly: false,
    popular: false,
    items: [
      { qty: 1, name: 'DIY lamp kit (unassembled)', kind: 'Physical' },
      { qty: 1, name: 'Video build course', kind: 'Digital' },
    ],
    shipping: { tr: 6, eu: 12 },
  },
  {
    id: 'studio-pair',
    name: 'Studio Pair',
    minPledge: 169,
    limit: 150,
    remaining: 58,
    backers: 92,
    estimatedDelivery: 'Apr 2027',
    digitalOnly: false,
    popular: false,
    items: [
      { qty: 2, name: 'Lumen lamp (any colour)', kind: 'Physical' },
      { qty: 2, name: 'Walnut base', kind: 'Physical' },
      { qty: 1, name: 'Spare spot head', kind: 'Physical' },
    ],
    shipping: { tr: 12, eu: 20, na: 34 },
  },
];

const LUMEN_STRETCH_GOALS: StretchGoal[] = [
  { amount: 60000, text: 'Funding goal — Lumen goes into production.' },
  { amount: 80000, text: 'Walnut base upgrade for every lamp tier.' },
  { amount: 100000, text: 'USB-C charging dock added to Studio Pair.' },
  { amount: 120000, text: 'Second colourway: Sage.' },
];

const LUMEN_TEAM: TeamMember[] = [
  { name: 'Elif Demir', role: 'Owner', initials: 'ED', tone: 'sage' },
  { name: 'Can Öztürk', role: 'Manager', initials: 'CÖ', tone: 'blue' },
  { name: 'Deniz Aydın', role: 'Designer', initials: 'DA', tone: 'sand' },
  { name: 'Mert Şahin', role: 'Engineer', initials: 'MŞ', tone: 'lilac' },
];

const LUMEN_DETAIL: Omit<CampaignDetail, 'summary'> = {
  tagline: 'A recycled-aluminium desk lamp with magnetic, swappable heads and a solid walnut base.',
  subcategory: 'Product design',
  backers: 1312,
  endsAt: 'Mon, Nov 16 2026 · 23:59 (TRT)',
  about: [
    'Lumen is a desk lamp built from recycled aluminium with three magnetic heads you swap in seconds: a wide diffuser for reading, a focused spot for detail work and a soft uplight for evenings. The arm hides its cable and the base is turned from solid walnut.',
    'Your pledge funds tooling for the arm joint, the first production run and safety certification. Rewards ship from our workshop in Ankara.',
  ],
  highlights: ['Recycled aluminium', '3 swappable heads', '2700–5000 K dimming', 'USB-C powered'],
  creator: { name: 'Atelier Nord', slug: 'atelier-nord', initials: 'AN', campaignCount: 3 },
  tiers: LUMEN_TIERS,
  stretchGoals: LUMEN_STRETCH_GOALS,
  team: LUMEN_TEAM,
  referralLink: 'seedline.app/c/lumen?ref=talhab',
};

/** Slugs to prerender with `generateStaticParams`. */
export function sampleCampaignSlugs() {
  return SAMPLE_CAMPAIGNS.map((campaign) => ({ slug: campaign.slug }));
}

/** Detail for a campaign slug, or `undefined` when the slug is unknown (call `notFound()`). */
export function getSampleCampaignDetail(slug: string): CampaignDetail | undefined {
  const summary = findSampleCampaign(slug);
  if (!summary) return undefined;
  if (summary.slug === 'lumen') return { summary, ...LUMEN_DETAIL };
  return {
    summary,
    ...LUMEN_DETAIL,
    tagline: summary.blurb,
    subcategory: summary.category,
    // Only Atelier Nord has a creator profile in the design, so every creator link opens it
    // (the design links all creators to the one profile too).
    creator: { name: summary.creator, slug: LUMEN_DETAIL.creator.slug, initials: initialsOf(summary.creator), campaignCount: 1 },
    referralLink: `seedline.app/c/${summary.slug}?ref=talhab`,
  };
}

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter((word) => /^\p{L}/u.test(word))
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join('');
}
