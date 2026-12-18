import { CATEGORIES } from '@/lib/sample-data/campaigns';

import type { CategoryFilter, DaysFilter, ExploreFilters, FilterOption, ProgressFilter, SortKey } from './types';

export const DEFAULT_FILTERS: ExploreFilters = { category: 'All', progress: 'any', days: 0 };

export const DEFAULT_SORT: SortKey = 'ending';

/** The design's Explore filter lists every category except Art (no live Art campaigns yet). */
export const CATEGORY_OPTIONS: FilterOption<CategoryFilter>[] = [
  { value: 'All', label: 'All categories' },
  ...CATEGORIES.filter((category) => category !== 'Art').map((category) => ({ value: category, label: category })),
];

export const PROGRESS_OPTIONS: FilterOption<ProgressFilter>[] = [
  { value: 'any', label: 'Any progress' },
  { value: 'lt50', label: 'Under 50%' },
  { value: 'mid', label: '50% – 99%' },
  { value: 'funded', label: 'Funded (100%+)' },
];

export const DAYS_OPTIONS: FilterOption<DaysFilter>[] = [
  { value: 0, label: 'Any time' },
  { value: 3, label: '3 days or less' },
  { value: 7, label: '7 days or less' },
  { value: 14, label: '14 days or less' },
  { value: 30, label: '30 days or less' },
];

export const SORT_OPTIONS: FilterOption<SortKey>[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'ending', label: 'Ending soon' },
  { value: 'funded', label: 'Most funded' },
];

/** id of the filter panel, so the phone "Filters" button can point at it (aria-controls). */
export const FILTER_PANEL_ID = 'explore-filters';
