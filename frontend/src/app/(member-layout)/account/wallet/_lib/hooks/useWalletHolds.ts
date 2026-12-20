'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchWalletHolds } from '../api';

export function useWalletHolds() {
  return useQuery({ queryKey: queryKeys.wallet.holds, queryFn: fetchWalletHolds });
}
