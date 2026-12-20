import type { CategoryStats, PlatformOverview, TopCreator, TopReferrer } from './types';

/**
 * Sample data matching `AdminAnalyticsController` DTOs.
 * Replace with TanStack Query hooks in `_lib/api.ts` during Group B integration.
 */
export const SAMPLE_PLATFORM_OVERVIEW: PlatformOverview = {
  endedCampaigns: 42,
  successfulCampaigns: 31,
  successRate: 73.8,
  pledgeCount: 4860,
  averagePledge: 84.5,
  deliveries: 1014,
  lateDeliveries: 68,
  lateRate: 6.7,
};

export const SAMPLE_CATEGORY_STATS: CategoryStats[] = [
  {
    categoryId: 1,
    categoryName: 'Design',
    parentName: null,
    endedCampaigns: 12,
    successfulCampaigns: 10,
    successRate: 83.3,
    pledgeCount: 1640,
    averagePledge: 96.4,
  },
  {
    categoryId: 2,
    categoryName: 'Product design',
    parentName: 'Design',
    endedCampaigns: 7,
    successfulCampaigns: 6,
    successRate: 85.7,
    pledgeCount: 1120,
    averagePledge: 108.25,
  },
  {
    categoryId: 3,
    categoryName: 'Technology',
    parentName: null,
    endedCampaigns: 9,
    successfulCampaigns: 7,
    successRate: 77.8,
    pledgeCount: 1210,
    averagePledge: 112.0,
  },
  {
    categoryId: 4,
    categoryName: 'Publishing',
    parentName: null,
    endedCampaigns: 8,
    successfulCampaigns: 6,
    successRate: 75.0,
    pledgeCount: 790,
    averagePledge: 48.75,
  },
  {
    categoryId: 5,
    categoryName: 'Games',
    parentName: null,
    endedCampaigns: 7,
    successfulCampaigns: 5,
    successRate: 71.4,
    pledgeCount: 830,
    averagePledge: 62.1,
  },
  {
    categoryId: 6,
    categoryName: 'Art',
    parentName: null,
    endedCampaigns: 0,
    successfulCampaigns: 0,
    successRate: null,
    pledgeCount: 0,
    averagePledge: null,
  },
];

export const SAMPLE_TOP_CREATORS: TopCreator[] = [
  { creatorId: 1, creatorName: 'Atelier Nord', fundedCampaigns: 3, backerCount: 1842, raised: 184250 },
  { creatorId: 5, creatorName: 'Northbeam Labs', fundedCampaigns: 2, backerCount: 1290, raised: 132600 },
  { creatorId: 3, creatorName: 'Selin Arda', fundedCampaigns: 2, backerCount: 640, raised: 41800 },
  { creatorId: 4, creatorName: 'Brewform', fundedCampaigns: 1, backerCount: 385, raised: 36400 },
];

export const SAMPLE_TOP_REFERRERS: TopReferrer[] = [
  { referrerId: 7, referrerName: 'talhab', referredPledges: 48, referredAmount: 5420, earnedCredit: 108.4 },
  { referrerId: 12, referrerName: 'egek', referredPledges: 34, referredAmount: 3910, earnedCredit: 78.2 },
  { referrerId: 15, referrerName: 'deniz_a', referredPledges: 21, referredAmount: 2180, earnedCredit: 43.6 },
  { referrerId: 19, referrerName: 'mert_s', referredPledges: 14, referredAmount: 1450, earnedCredit: 29.0 },
];
