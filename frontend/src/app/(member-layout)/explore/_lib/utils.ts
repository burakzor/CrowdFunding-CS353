import type { ExploreCampaignsParams } from '@/lib/campaigns/schemas';
import type { FlatCategory } from '@/lib/catalog/schemas';

import { EXPLORE_PAGE_SIZE, PROGRESS_OPTIONS, SORT_TO_API } from './constants';
import type { ActiveFilter, ExploreFilters, ProgressFilter, SortKey } from './types';

function progressBounds(progress: ProgressFilter): { minProgress?: number; maxProgress?: number } {
  if (progress === 'lt50') return { maxProgress: 49 };
  if (progress === 'mid') return { minProgress: 50, maxProgress: 99 };
  if (progress === 'funded') return { minProgress: 100 };
  return {};
}

export function toExploreQueryParams(
  filters: ExploreFilters,
  sort: SortKey,
  search: string,
  page: number,
): ExploreCampaignsParams {
  const { minProgress, maxProgress } = progressBounds(filters.progress);
  return {
    q: search.trim() || undefined,
    categoryId: filters.category ?? undefined,
    minProgress,
    maxProgress,
    daysLeft: filters.days === 0 ? undefined : filters.days,
    sort: SORT_TO_API[sort],
    page,
    size: EXPLORE_PAGE_SIZE,
  };
}

/** Non-default filters, in panel order, labelled for the removable chips. */
export function getActiveFilters(filters: ExploreFilters, categories: FlatCategory[]): ActiveFilter[] {
  const active: ActiveFilter[] = [];
  if (filters.category !== null) {
    const match = categories.find((cat) => cat.categoryId === filters.category);
    active.push({ key: 'category', label: match ? match.name : `Category #${filters.category}` });
  }
  if (filters.progress !== 'any') {
    const option = PROGRESS_OPTIONS.find((o) => o.value === filters.progress);
    active.push({ key: 'progress', label: option ? option.label : filters.progress });
  }
  if (filters.days !== 0) active.push({ key: 'days', label: `≤ ${filters.days} days left` });
  return active;
}
