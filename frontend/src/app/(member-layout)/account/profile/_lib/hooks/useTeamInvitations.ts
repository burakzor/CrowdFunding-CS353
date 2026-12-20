'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchInvitations, respondToInvitation } from '../invitation-api';

export function useTeamInvitations() {
  return useQuery({ queryKey: queryKeys.me.invitations, queryFn: fetchInvitations });
}

interface RespondInput {
  campaignId: number;
  accept: boolean;
}

/**
 * Accepts or declines an invitation. The list is not refetched right away, so the answered row stays
 * on screen with its result; an accepted invitation adds the campaign to the member's dashboard.
 */
export function useRespondToInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, accept }: RespondInput) => respondToInvitation(campaignId, accept),
    onSuccess: (_data, { accept }) => {
      if (accept) void queryClient.invalidateQueries({ queryKey: queryKeys.me.campaigns });
    },
  });
}
