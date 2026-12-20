'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchMyPledges } from '../api';

/** GET /api/pledges: every pledge of the signed-in member. */
export function useMyPledges() {
  return useQuery({ queryKey: queryKeys.pledges.all, queryFn: fetchMyPledges });
}
