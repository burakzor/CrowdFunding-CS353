'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';

import CampaignCard from '@/components/features/CampaignCard';
import Card from '@/components/ui/Card';
import { useCategories } from '@/hooks/useCatalog';
import { toCampaignSummary } from '@/lib/campaigns/mappers';
import { flattenCategoryTree } from '@/lib/catalog/schemas';
import { cn } from '@/lib/cn';
import { parseNumericId } from '@/lib/sample-data/campaigns';

import { DEFAULT_FILTERS, DEFAULT_SORT } from '../_lib/constants';
import { useExploreCampaigns } from '../_lib/hooks/useExploreCampaigns';
import type { ExploreFilters, FilterKey, SortKey } from '../_lib/types';
import { getActiveFilters } from '../_lib/utils';
import ActiveFilterChips from './ActiveFilterChips';
import CategoryChipStrip from './CategoryChipStrip';
import EmptyResults from './EmptyResults';
import ExploreHeader from './ExploreHeader';
import FilterPanel from './FilterPanel';
import FiltersToggleButton from './FiltersToggleButton';
import LoadMoreButton from './LoadMoreButton';
import SortControl from './SortControl';
import SortSelect from './SortSelect';

/**
 * Interactive Explore view backed by `GET /api/campaigns` and `GET /api/categories`.
 */
export default function CampaignBrowser() {
  const searchParams = useSearchParams();
  const initialCategory = parseNumericId(searchParams.get('categoryId') ?? '');

  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<ExploreFilters>(() => ({
    ...DEFAULT_FILTERS,
    category: initialCategory,
  }));
  const [sort, setSort] = useState<SortKey>(DEFAULT_SORT);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const { data: categoryTree } = useCategories();
  const categories = flattenCategoryTree(categoryTree ?? []);
  const activeFilters = getActiveFilters(filters, categories);

  const {
    data,
    isLoading,
    isError,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useExploreCampaigns(filters, sort, search);

  const items = (data?.pages ?? []).flatMap((page) => page.items).map(toCampaignSummary);
  const totalCount = data?.pages[0]?.total ?? items.length;

  function updateFilters(patch: Partial<ExploreFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function removeFilter(key: FilterKey) {
    updateFilters({ [key]: DEFAULT_FILTERS[key] });
  }

  function resetAll() {
    setSearch('');
    setFilters(DEFAULT_FILTERS);
    setSort(DEFAULT_SORT);
  }

  return (
    <>
      <ExploreHeader search={search} onSearchChange={setSearch} />
      <CategoryChipStrip
        categories={categories}
        selected={filters.category}
        onSelect={(category) => updateFilters({ category })}
      />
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
          categories={categories}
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
                <strong className="text-ink">{totalCount}</strong>
                <span>{totalCount === 1 ? ' live campaign' : ' live campaigns'}</span>
              </p>
              <ActiveFilterChips filters={activeFilters} onRemove={removeFilter} />
            </div>
            <SortControl sort={sort} onSortChange={setSort} />
          </div>

          {isLoading ? (
            <Card key="loading" className="py-12 text-center text-sm text-slate">
              Loading live campaigns…
            </Card>
          ) : isError ? (
            <Card key="error" className="py-10 text-center text-sm text-danger">
              Could not load campaigns right now. Please try again shortly.
            </Card>
          ) : items.length === 0 ? (
            <EmptyResults key="empty" onReset={resetAll} />
          ) : (
            <ul key="results" className="m-0 grid list-none gap-3.5 p-0 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {items.map((campaign) => (
                <li key={campaign.id} className="flex flex-col">
                  <CampaignCard campaign={campaign} variant="detailed" />
                </li>
              ))}
            </ul>
          )}

          {hasNextPage ? (
            <LoadMoreButton loading={isFetchingNextPage} onLoadMore={() => fetchNextPage()} />
          ) : null}
        </div>
      </div>
    </>
  );
}
