'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { addComment, deleteComment, getComments } from '../api';
import type { CreateCommentPayload } from '../schemas';

export function useComments(campaignId: number) {
  return useQuery({
    queryKey: queryKeys.campaigns.comments(campaignId),
    queryFn: () => getComments(campaignId),
    enabled: Number.isInteger(campaignId) && campaignId > 0,
  });
}

export function useAddComment(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCommentPayload) => addComment(campaignId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.comments(campaignId) });
    },
  });
}

export function useDeleteComment(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: number) => deleteComment(campaignId, commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.comments(campaignId) });
    },
  });
}
