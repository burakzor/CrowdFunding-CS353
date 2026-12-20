'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { checkPledge } from '../api';
import type { PledgeInput } from '../schemas';
import { useDebouncedValue } from './useDebouncedValue';

/** Wait for typing to pause before asking the server to check the pledge. */
const CHECK_DEBOUNCE_MS = 400;

/**
 * Runs the backend's pledge checklist (POST /api/pledges/check) for the current form state.
 * `isCurrent` is true only when the result belongs to exactly `input` (not a debounced or older one).
 */
export function usePledgeCheck(input: PledgeInput | null) {
  const debounced = useDebouncedValue(input, CHECK_DEBOUNCE_MS);
  const query = useQuery({
    queryKey: queryKeys.pledges.check(debounced ?? { campaignId: 0, tierNo: 0, regionId: 0, amount: 0 }),
    queryFn: () => checkPledge(debounced as PledgeInput),
    enabled: debounced !== null,
    placeholderData: keepPreviousData,
    staleTime: 0,
    retry: false,
  });

  const settled = input !== null && debounced !== null && sameInput(input, debounced);
  return { ...query, isCurrent: settled && query.isSuccess && !query.isPlaceholderData && !query.isFetching };
}

function sameInput(a: PledgeInput, b: PledgeInput) {
  return a.campaignId === b.campaignId && a.tierNo === b.tierNo && a.regionId === b.regionId && a.amount === b.amount;
}
