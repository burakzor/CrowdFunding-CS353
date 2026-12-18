'use client';

import { useState, type ReactNode } from 'react';

import CampaignCard from '@/components/features/CampaignCard';
import { cn } from '@/lib/cn';
import type { CampaignSummary } from '@/lib/sample-data/types';

import { DEFAULT_FILTERS, DEFAULT_SORT } from '../_lib/constants';
import type { ExploreFilters, FilterKey, SortKey } from '../_lib/types';
import { filterCampaigns, getActiveFilters, sortCampaigns } from '../_lib/utils';
import ActiveFilterChips from './ActiveFilterChips';
import CategoryChipStrip from './CategoryChipStrip';
import EmptyResults from './EmptyResults';
import FilterPanel from './FilterPanel';
import FiltersToggleButton from './FiltersToggleButton';
import SortControl from './SortControl';
import SortSelect from './SortSelect';

interface CampaignBrowserProps {
  campaigns: CampaignSummary[];
  /** Server-rendered content below the results (the "Load more" button). */
  children?: ReactNode;
}

/**
 * Interactive part of Explore: filter, sort and list campaigns.
 * From 900px the filters are a sidebar with a segmented sort control; on phones
 * they collapse into category pills, a "Filters" toggle and a sort select.
 */
export default function CampaignBrowser({ campaigns, children }: CampaignBrowserProps) {
  const [filters, setFilters] = useState<ExploreFilters>(DEFAULT_FILTERS);
  const [sort, setSort] = useState<SortKey>(DEFAULT_SORT);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const results = sortCampaigns(filterCampaigns(campaigns, filters), sort);
  const activeFilters = getActiveFilters(filters);

  function updateFilters(patch: Partial<ExploreFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function removeFilter(key: FilterKey) {
    updateFilters({ [key]: DEFAULT_FILTERS[key] });
  }

  function resetAll() {
    setFilters(DEFAULT_FILTERS);
    setSort(DEFAULT_SORT);
  }

  return (
    <>
      <CategoryChipStrip selected={filters.category} onSelect={(category) => updateFilters({ category })} />
      <div className="mx-auto flex w-full max-w-page flex-col gap-3.5 px-4 pt-3.5 pb-12 nav:flex-row nav:items-start nav:gap-8 nav:px-6 nav:pt-8 nav:pb-20">
        <div className="flex items-center justify-between gap-2.5 nav:hidden">
          <FiltersToggleButton
            open={filtersOpen}
            activeCount={activeFilters.length}
            onToggle={() => setFiltersOpen((open) => !open)}
          />
          <SortSelect sort={sort} onSortChange={setSort} />
        </div>
        {activeFilters.length > 0 ? (
          <ActiveFilterChips filters={activeFilters} onRemove={removeFilter} className="nav:hidden" />
        ) : null}
        <FilterPanel
          filters={filters}
          onCategoryChange={(category) => updateFilters({ category })}
          onProgressChange={(progress) => updateFilters({ progress })}
          onDaysChange={(days) => updateFilters({ days })}
          onReset={resetAll}
          className={cn(filtersOpen ? 'flex' : 'hidden', 'nav:flex')}
        />
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="hidden flex-wrap items-center justify-between gap-3 nav:flex">
            <div className="flex flex-wrap items-center gap-2">
              <p className="m-0 text-ui text-body">
                <strong className="text-ink">{results.length}</strong>
                <span>{' live campaigns'}</span>
              </p>
              <ActiveFilterChips filters={activeFilters} onRemove={removeFilter} />
            </div>
            <SortControl sort={sort} onSortChange={setSort} />
          </div>
          {results.length === 0 ? (
            <EmptyResults key="empty" onReset={resetAll} />
          ) : (
            <ul key="results" className="m-0 grid list-none gap-3.5 p-0 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {results.map((campaign) => (
                <li key={campaign.slug} className="flex flex-col">
                  <CampaignCard campaign={campaign} variant="detailed" />
                </li>
              ))}
            </ul>
          )}
          {children}
        </div>
      </div>
    </>
  );
}
