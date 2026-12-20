'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchWallet } from '../api';

/** The signed-in member's wallet balances (header pill, wallet page, pledge summary). */
export function useWallet({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: queryKeys.wallet.balance, queryFn: fetchWallet, enabled });
}
