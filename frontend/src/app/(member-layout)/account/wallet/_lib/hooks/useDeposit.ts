'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { depositFunds } from '../api';

/** POST /api/wallet/deposits; the response is the new balance, so the header pill updates at once. */
export function useDeposit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: depositFunds,
    onSuccess: (wallet) => {
      queryClient.setQueryData(queryKeys.wallet.balance, wallet);
      void queryClient.invalidateQueries({ queryKey: queryKeys.wallet.all });
    },
  });
}
