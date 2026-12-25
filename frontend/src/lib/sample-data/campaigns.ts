import type { CampaignSummary, CategoryName } from './types';

/** Categories in the order the design lists them (Home chips, Explore filter). */
export const CATEGORIES: CategoryName[] = [
  'Technology',
  'Design',
  'Games',
  'Film & Video',
  'Music',
  'Publishing',
  'Food & Craft',
  'Art',
];

/** Live campaigns from the design (Explore and Home "Ending soon"). */
export const SAMPLE_CAMPAIGNS: CampaignSummary[] = [
  {
    id: 1,
    title: 'Lumen — Modular Desk Lamp',
    creator: 'Atelier Nord',
    creatorId: 1,
    category: 'Design',
    blurb: 'Recycled-aluminium lamp with swappable heads and a walnut base.',
    pledged: 99940,
    goal: 60000,
    daysLeft: 9,
    ageDays: 21,
    tone: 'sage',
  },
  {
    id: 2,
    title: 'Driftwood: A Tide-Bound Puzzle Game',
    creator: 'Lowtide Studio',
    creatorId: 2,
    category: 'Games',
    blurb: 'A hand-painted puzzle adventure where every move turns the tide.',
    pledged: 38450,
    goal: 50000,
    daysLeft: 2,
    ageDays: 28,
    tone: 'blue',
  },
  {
    id: 3,
    title: 'Field Notes from Anatolia',
    creator: 'Selin Arda',
    creatorId: 3,
    category: 'Publishing',
    blurb: 'A 240-page photo book of villages along the old silk road.',
    pledged: 14200,
    goal: 12000,
    daysLeft: 16,
    ageDays: 14,
    tone: 'sand',
  },
  {
    id: 4,
    title: 'Kettle One — Precision Pour-Over',
    creator: 'Brewform',
    creatorId: 4,
    category: 'Food & Craft',
    blurb: 'A gooseneck kettle that holds temperature to a single degree.',
    pledged: 22780,
    goal: 40000,
    daysLeft: 21,
    ageDays: 9,
    tone: 'rose',
  },
  {
    id: 5,
    title: 'Orbit Mini — Pocket Weather Station',
    creator: 'Northbeam Labs',
    creatorId: 5,
    category: 'Technology',
    blurb: 'Pressure, humidity and air quality in a device the size of a coin.',
    pledged: 71300,
    goal: 45000,
    daysLeft: 5,
    ageDays: 25,
    tone: 'olive',
  },
  {
    id: 6,
    title: 'The Quiet Hours — Album on Vinyl',
    creator: 'Mira Kaya',
    creatorId: 6,
    category: 'Music',
    blurb: 'A debut record of piano and field recordings, pressed on 180g vinyl.',
    pledged: 6120,
    goal: 15000,
    daysLeft: 27,
    ageDays: 3,
    tone: 'lilac',
  },
  {
    id: 7,
    title: 'Paper Atlas — Fold-Out City Maps',
    creator: 'Grid & Ink',
    creatorId: 7,
    category: 'Publishing',
    blurb: 'Illustrated fold-out maps of ten walkable cities.',
    pledged: 9870,
    goal: 10000,
    daysLeft: 1,
    ageDays: 29,
    tone: 'sand',
  },
  {
    id: 8,
    title: 'Stillwater — A Short Film',
    creator: 'Ferry Films',
    creatorId: 8,
    category: 'Film & Video',
    blurb: 'A 20-minute drama about a ferry captain on his last crossing.',
    pledged: 18400,
    goal: 30000,
    daysLeft: 12,
    ageDays: 18,
    tone: 'blue',
  },
  {
    id: 9,
    title: 'Tessera — Modular Wall Planters',
    creator: 'Kiln Collective',
    creatorId: 9,
    category: 'Design',
    blurb: 'Stoneware tiles that click together into a living wall.',
    pledged: 4050,
    goal: 20000,
    daysLeft: 38,
    ageDays: 1,
    tone: 'olive',
  },
];

const POSITIVE_INT_PATTERN = /^[1-9]\d*$/;
const INT32_MAX = 2_147_483_647;

export function parseNumericId(raw: number | string): number | null {
  if (typeof raw === 'number') {
    return Number.isInteger(raw) && raw > 0 && raw <= INT32_MAX ? raw : null;
  }
  if (!POSITIVE_INT_PATTERN.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) && num > 0 && num <= INT32_MAX ? num : null;
}

export function findSampleCampaign(id: number | string) {
  const numericId = parseNumericId(id);
  if (numericId === null) return undefined;
  return SAMPLE_CAMPAIGNS.find((campaign) => campaign.id === numericId);
}
