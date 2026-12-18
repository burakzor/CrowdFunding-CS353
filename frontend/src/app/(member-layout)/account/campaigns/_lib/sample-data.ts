/**
 * Design sample data for the creator dashboard. Replace with `basicFetch`
 * fetchers in `_lib/api.ts` once the backend exposes the creator endpoints.
 */
import type { BackerSurvey, CampaignPayout, CreatorCampaign, Shipment, ShipmentTotals } from './types';

export const SAMPLE_CREATOR_CAMPAIGNS: CreatorCampaign[] = [
  {
    id: 'loom',
    title: 'Pocket Loom — Travel Weaving Kit',
    status: 'PENDING_REVIEW',
    meta: 'Goal $25,000 · 45 days',
    summary: 'Waiting for an administrator. It goes live on the start date once approved.',
    submittedOn: 'Dec 16',
  },
  {
    id: 'map',
    title: 'Bosphorus Night Map — Letterpress Print',
    status: 'SUCCESSFUL',
    meta: '$18,400 of $12,000 · ended Oct 1',
    summary: 'Funded at 153%. The payout is in your wallet; now collect survey answers and ship the rewards.',
  },
  {
    id: 'journal',
    title: 'Fieldnote — Waxed Cotton Journal',
    status: 'REJECTED',
    meta: 'Goal $8,000 · reviewed Oct 30',
    summary: 'The campaign was rejected. Fix the issue below and submit it again.',
    rejection: {
      reviewedOn: 'Oct 30',
      reason:
        'The reward tiers promise delivery in 3 weeks but the physical items have no shipping regions. Add shipping costs for every region you plan to ship to and resubmit.',
    },
  },
  {
    id: 'garden',
    title: 'Desk Garden — Self-watering Pot',
    status: 'FAILED',
    meta: '$3,150 of $10,000 · ended Aug 9',
    summary:
      'The goal wasn’t reached. All pledges were released back to the backers and you and your team were notified.',
  },
];

export const DEFAULT_SELECTED_CAMPAIGN = 'map';

/** Payout, surveys and shipments of the funded campaign ("Bosphorus Night Map"). */
export const SAMPLE_PAYOUT: CampaignPayout = {
  collected: 18400,
  backers: 241,
  feePercent: 5,
  fee: 920,
  paid: 17480,
  paidOn: 'Oct 2, 2026',
};

export const SAMPLE_REWARD_TIERS = ['Framed Print', 'Digital Map'];

export const SAMPLE_SURVEYS: BackerSurvey[] = [
  {
    id: 'address',
    title: 'Shipping address & frame colour',
    rewardTier: 'Framed Print',
    questions: 4,
    due: 'Oct 20',
    answered: 188,
    recipients: 196,
  },
  {
    id: 'credits',
    title: 'Name for the credits page',
    rewardTier: 'Digital Map',
    questions: 1,
    due: 'Oct 20',
    answered: 39,
    recipients: 45,
  },
];

export const SAMPLE_SHIPMENT_TOTALS: ShipmentTotals = { delivered: 152, shipped: 36, preparing: 8, late: 2 };

export const SAMPLE_SHIPMENTS: Shipment[] = [
  {
    id: 's1',
    backer: 'Ege Koyuncu',
    tierRegion: 'Framed Print · Türkiye',
    tracking: 'Yurtiçi · 7340 2211 89',
    estimated: 'Nov 20',
    status: 'DELIVERED',
    late: false,
  },
  {
    id: 's2',
    backer: 'Jonas Weber',
    tierRegion: 'Framed Print · Europe',
    tracking: 'DHL · 00340434 1925',
    estimated: 'Nov 28',
    status: 'SHIPPED',
    late: false,
  },
  {
    id: 's3',
    backer: 'Maya Chen',
    tierRegion: 'Framed Print · North America',
    tracking: 'UPS · 1Z 999 AA1 01',
    estimated: 'Dec 5 · late',
    status: 'SHIPPED',
    late: true,
  },
  {
    id: 's4',
    backer: 'Selin Arda',
    tierRegion: 'Framed Print · Türkiye',
    tracking: '—',
    estimated: 'Nov 20',
    status: 'PREPARING',
    late: false,
  },
];
