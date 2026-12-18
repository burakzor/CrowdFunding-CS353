import { percentOf } from '@/lib/format';
import type { CampaignSummary } from '@/lib/sample-data/types';

import { PROGRESS_OPTIONS } from './constants';
import type { ActiveFilter, ExploreFilters, ProgressFilter, SortKey } from './types';

const MATCHES_PROGRESS: Record<ProgressFilter, (pct: number) => boolean> = {
  any: () => true,
  lt50: (pct) => pct < 50,
  mid: (pct) => pct >= 50 && pct < 100,
  funded: (pct) => pct >= 100,
};

const COMPARE: Record<SortKey, (a: CampaignSummary, b: CampaignSummary) => number> = {
  newest: (a, b) => a.ageDays - b.ageDays,
  ending: (a, b) => a.daysLeft - b.daysLeft,
  funded: (a, b) => b.pledged - a.pledged,
};

export function filterCampaigns(campaigns: CampaignSummary[], filters: ExploreFilters) {
  return campaigns.filter(
    (campaign) =>
      (filters.category === 'All' || campaign.category === filters.category) &&
      MATCHES_PROGRESS[filters.progress](percentOf(campaign.pledged, campaign.goal)) &&
      (filters.days === 0 || campaign.daysLeft <= filters.days),
  );
}

export function sortCampaigns(campaigns: CampaignSummary[], sort: SortKey) {
  return [...campaigns].sort(COMPARE[sort]);
}

/** Non-default filters, in panel order, labelled for the removable chips. */
export function getActiveFilters(filters: ExploreFilters): ActiveFilter[] {
  const active: ActiveFilter[] = [];
  if (filters.category !== 'All') active.push({ key: 'category', label: filters.category });
  if (filters.progress !== 'any') {
    const option = PROGRESS_OPTIONS.find((o) => o.value === filters.progress);
    active.push({ key: 'progress', label: option ? option.label : filters.progress });
  }
  if (filters.days !== 0) active.push({ key: 'days', label: `≤ ${filters.days} days left` });
  return active;
}
