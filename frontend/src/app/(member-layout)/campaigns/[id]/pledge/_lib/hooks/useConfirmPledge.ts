'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { confirmPledge } from '../api';

/**
 * POST /api/pledges. Afterwards the wallet, the pledge lists and every campaign view (the detail page
 * and the Explore cards show its totals) are stale;
 * the confirmation and the new pledge are cached for the "Pledge confirmed" page.
 */
export function useConfirmPledge() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: confirmPledge,
    onSuccess: (confirmation, { campaignId }) => {
      // Invalidate first: setQueryData below clears the invalidated flag on the entries it writes.
      void queryClient.invalidateQueries({ queryKey: queryKeys.wallet.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.pledges.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.analytics.referrals });
      queryClient.setQueryData(queryKeys.pledges.confirmation(campaignId), confirmation);
      queryClient.setQueryData(queryKeys.pledges.detail(campaignId), confirmation.pledge);
    },
  });
}
