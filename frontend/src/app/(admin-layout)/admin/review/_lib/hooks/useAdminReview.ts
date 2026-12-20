'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { getAdminReviewQueue, reviewCampaign, suspendCampaign } from '../api';
import type { ReviewPayload } from '../schemas';

export function useAdminReviewQueue(enabled = true) {
  return useQuery({
    queryKey: queryKeys.admin.reviewQueue,
    queryFn: getAdminReviewQueue,
    enabled,
  });
}

export function useReviewCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, payload }: { campaignId: number; payload: ReviewPayload }) =>
      reviewCampaign(campaignId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.reviewQueue });
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.detail(variables.campaignId) });
    },
  });
}

export function useSuspendCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: number) => suspendCampaign(campaignId),
    onSuccess: (_data, campaignId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.detail(campaignId) });
    },
  });
}
