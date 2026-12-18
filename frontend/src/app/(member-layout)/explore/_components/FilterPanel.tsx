import { cn } from '@/lib/cn';

import { CATEGORY_OPTIONS, DAYS_OPTIONS, FILTER_PANEL_ID, PROGRESS_OPTIONS } from '../_lib/constants';
import type { CategoryFilter, DaysFilter, ExploreFilters, ProgressFilter } from '../_lib/types';
import FilterOptionGroup from './FilterOptionGroup';

interface FilterPanelProps {
  filters: ExploreFilters;
  onCategoryChange: (category: CategoryFilter) => void;
  onProgressChange: (progress: ProgressFilter) => void;
  onDaysChange: (days: DaysFilter) => void;
  onReset: () => void;
  /** Visibility classes: the panel is a sidebar from 900px and a toggled panel on phones. */
  className?: string;
}

/** Category, funding progress and days remaining filters with "Reset all". */
export default function FilterPanel({
  filters,
  onCategoryChange,
  onProgressChange,
  onDaysChange,
  onReset,
  className,
}: FilterPanelProps) {
  return (
    <aside
      id={FILTER_PANEL_ID}
      aria-label="Filters"
      className={cn(
        'w-full flex-none flex-col gap-5 rounded-2xl border border-line bg-surface p-5.5 nav:w-65',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <h2 className="m-0 font-display text-lg font-bold">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          className="cursor-pointer border-0 bg-transparent px-1 py-2 text-sm font-semibold text-primary hover:text-primary-dark"
        >
          Reset all
        </button>
      </div>
      <FilterOptionGroup
        title="Category"
        options={CATEGORY_OPTIONS}
        selected={filters.category}
        onSelect={onCategoryChange}
      />
      <div className="h-px bg-line" />
      <FilterOptionGroup
        title="Funding progress"
        options={PROGRESS_OPTIONS}
        selected={filters.progress}
        onSelect={onProgressChange}
      />
      <div className="h-px bg-line" />
      <FilterOptionGroup title="Days remaining" options={DAYS_OPTIONS} selected={filters.days} onSelect={onDaysChange} />
    </aside>
  );
}
