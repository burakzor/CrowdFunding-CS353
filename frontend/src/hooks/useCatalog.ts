'use client';

import { useQuery } from '@tanstack/react-query';

import { getCategories, getRegions } from '@/lib/catalog/api';
import { queryKeys } from '@/lib/http/query-keys';

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  });
}

export function useRegions() {
  return useQuery({
    queryKey: queryKeys.regions.all,
    queryFn: getRegions,
    staleTime: 5 * 60_000,
  });
}
