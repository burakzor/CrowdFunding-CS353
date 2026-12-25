'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

import CampaignCard from '@/components/features/CampaignCard';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useCategories } from '@/hooks/useCatalog';
import { toCampaignSummary } from '@/lib/campaigns/mappers';
import { flattenCategoryTree } from '@/lib/catalog/schemas';
import { cn } from '@/lib/cn';
import { parseNumericId } from '@/lib/sample-data/campaigns';

import { DEFAULT_FILTERS, DEFAULT_SORT } from '../_lib/constants';
import { useExploreCampaigns } from '../_lib/hooks/useExploreCampaigns';
import type { DaysFilter, ExploreFilters, FilterKey, ProgressFilter, SortKey } from '../_lib/types';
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

const MAX_SEARCH_LENGTH = 200;
const SEARCH_DEBOUNCE_MS = 280;

function parseProgressFilter(raw: string | null): ProgressFilter {
  if (raw === 'lt50' || raw === 'mid' || raw === 'funded') return raw;
  return DEFAULT_FILTERS.progress;
}

function parseDaysFilter(raw: string | null): DaysFilter {
  if (raw === '3') return 3;
  if (raw === '7') return 7;
  if (raw === '14') return 14;
  if (raw === '30') return 30;
  return DEFAULT_FILTERS.days;
}

function parseSortKey(raw: string | null): SortKey {
  if (raw === 'newest' || raw === 'ending' || raw === 'funded') return raw;
  return DEFAULT_SORT;
}

function buildExploreHref(filters: ExploreFilters, sort: SortKey, query: string): string {
  const params = new URLSearchParams();
  const trimmed = query.trim().slice(0, MAX_SEARCH_LENGTH);
  if (trimmed) params.set('q', trimmed);
  if (filters.category !== null) params.set('categoryId', String(filters.category));
  if (filters.progress !== DEFAULT_FILTERS.progress) params.set('progress', filters.progress);
  if (filters.days !== DEFAULT_FILTERS.days) params.set('days', String(filters.days));
  if (sort !== DEFAULT_SORT) params.set('sort', sort);
  const qs = params.toString();
  return qs ? `${routes.explore}?${qs}` : routes.explore;
}

/**
 * Interactive Explore view backed by `GET /api/campaigns` and `GET /api/categories`.
 */
export default function CampaignBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const urlQuery = (searchParams.get('q') ?? '').slice(0, MAX_SEARCH_LENGTH);
  const filters: ExploreFilters = {
    category: parseNumericId(searchParams.get('categoryId') ?? ''),
    progress: parseProgressFilter(searchParams.get('progress')),
    days: parseDaysFilter(searchParams.get('days')),
  };
  const sort = parseSortKey(searchParams.get('sort'));

  const [search, setSearch] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [pendingQuery, setPendingQuery] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    if (pendingQuery !== urlQuery) {
      setSearch(urlQuery);
    }
    setPendingQuery(null);
  }

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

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
  } = useExploreCampaigns(filters, sort, urlQuery);

  const items = (data?.pages ?? []).flatMap((page) => page.items).map(toCampaignSummary);
  const totalCount = data?.pages[0]?.total ?? items.length;

  function clearSearchTimer() {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
  }

  function syncUrl(nextFilters: ExploreFilters, nextSort: SortKey, nextQuery: string) {
    clearSearchTimer();
    const normalized = nextQuery.trim().slice(0, MAX_SEARCH_LENGTH);
    setPendingQuery(normalized);
    router.replace(buildExploreHref(nextFilters, nextSort, normalized), { scroll: false });
  }

  function handleSearchChange(nextValue: string) {
    const clamped = nextValue.slice(0, MAX_SEARCH_LENGTH);
    setSearch(clamped);
    clearSearchTimer();
    searchTimerRef.current = setTimeout(() => {
      searchTimerRef.current = null;
      const normalized = clamped.trim();
      setPendingQuery(normalized);
      router.replace(buildExploreHref(filters, sort, normalized), { scroll: false });
    }, SEARCH_DEBOUNCE_MS);
  }

  function updateFilters(patch: Partial<ExploreFilters>) {
    syncUrl({ ...filters, ...patch }, sort, search);
  }

  function updateSort(nextSort: SortKey) {
    syncUrl(filters, nextSort, search);
  }

  function removeFilter(key: FilterKey) {
    updateFilters({ [key]: DEFAULT_FILTERS[key] });
  }

  function resetAll() {
    clearSearchTimer();
    setSearch('');
    setPendingQuery('');
    router.replace(routes.explore, { scroll: false });
  }

  return (
    <>
      <ExploreHeader search={search} onSearchChange={handleSearchChange} />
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
          <SortSelect sort={sort} onSortChange={updateSort} />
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
          <h2 className="sr-only">Campaign results</h2>
          <div className="hidden flex-wrap items-center justify-between gap-3 nav:flex">
            <div className="flex flex-wrap items-center gap-2">
              <p className="m-0 text-ui text-body">
                <strong className="text-ink">{totalCount}</strong>
                <span>{totalCount === 1 ? ' live campaign' : ' live campaigns'}</span>
              </p>
              <ActiveFilterChips filters={activeFilters} onRemove={removeFilter} />
            </div>
            <SortControl sort={sort} onSortChange={updateSort} />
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
