import type { CategoryName } from '@/lib/sample-data/types';

export type SortKey = 'newest' | 'ending' | 'funded';

export type CategoryFilter = 'All' | CategoryName;

/** `lt50` = under 50%, `mid` = 50–99%, `funded` = 100% or more. */
export type ProgressFilter = 'any' | 'lt50' | 'mid' | 'funded';

/** Maximum days left; `0` means any time. */
export type DaysFilter = 0 | 3 | 7 | 14 | 30;

export interface ExploreFilters {
  category: CategoryFilter;
  progress: ProgressFilter;
  days: DaysFilter;
}

export type FilterKey = keyof ExploreFilters;

export interface FilterOption<T> {
  value: T;
  label: string;
}

/** An active (non-default) filter, shown as a removable chip. */
export interface ActiveFilter {
  key: FilterKey;
  label: string;
}
