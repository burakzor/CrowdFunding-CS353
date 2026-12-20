'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchCategoryStats, fetchPlatformOverview, fetchTopCreators, fetchTopReferrers } from '../api';
import type { AnalyticsPeriod } from '../schemas';

/** Rows in the top creators / top referrers tables. */
export const TOP_LIMIT = 10;

export function usePlatformOverview() {
  return useQuery({ queryKey: queryKeys.admin.analyticsOverview, queryFn: fetchPlatformOverview });
}

export function useCategoryStats(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: queryKeys.admin.analyticsCategories(period.from, period.to),
    queryFn: () => fetchCategoryStats(period),
    placeholderData: keepPreviousData,
  });
}

export function useTopCreators(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: queryKeys.admin.analyticsTopCreators(period.from, period.to, TOP_LIMIT),
    queryFn: () => fetchTopCreators(period, TOP_LIMIT),
    placeholderData: keepPreviousData,
  });
}

export function useTopReferrers(period: AnalyticsPeriod) {
  return useQuery({
    queryKey: queryKeys.admin.analyticsTopReferrers(period.from, period.to, TOP_LIMIT),
    queryFn: () => fetchTopReferrers(period, TOP_LIMIT),
    placeholderData: keepPreviousData,
  });
}
