import type { CampaignSummary } from '@/lib/sample-data/types';

/** The `count` campaigns with the fewest days left, soonest first. */
export function getEndingSoon(campaigns: CampaignSummary[], count: number) {
  return [...campaigns].sort((a, b) => a.daysLeft - b.daysLeft).slice(0, count);
}
