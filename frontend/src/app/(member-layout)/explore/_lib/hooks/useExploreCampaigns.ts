'use client';

import { useInfiniteQuery } from '@tanstack/react-query';

import { exploreCampaigns } from '@/lib/campaigns/api';
import { queryKeys } from '@/lib/http/query-keys';

import type { ExploreFilters, SortKey } from '../types';
import { toExploreQueryParams } from '../utils';

export function useExploreCampaigns(filters: ExploreFilters, sort: SortKey, search: string) {
  const keyParams = {
    q: search.trim(),
    categoryId: filters.category,
    progress: filters.progress,
    days: filters.days,
    sort,
  };

  return useInfiniteQuery({
    queryKey: queryKeys.campaigns.explore(keyParams),
    initialPageParam: 0,
    queryFn: ({ pageParam }) => exploreCampaigns(toExploreQueryParams(filters, sort, search, pageParam)),
    getNextPageParam: (lastPage) => {
      const loaded = (lastPage.page + 1) * lastPage.size;
      return loaded < lastPage.total ? lastPage.page + 1 : undefined;
    },
  });
}
