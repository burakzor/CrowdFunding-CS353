'use client';

import { useQueries, useQuery } from '@tanstack/react-query';

import { getCampaignTeam } from '@/lib/campaigns/detail-api';
import { queryKeys } from '@/lib/http/query-keys';

import { fetchCreatorCampaigns } from '../api';
import { mergeTeams } from '../utils';

/** The creator's public campaigns. */
export function useCreatorCampaigns(creatorId: number) {
  return useQuery({
    queryKey: queryKeys.creators.campaigns(creatorId),
    queryFn: () => fetchCreatorCampaigns(creatorId),
  });
}

/**
 * Everyone on the teams of these campaigns, one GET /api/campaigns/{id}/team each (the campaign
 * page shares the cache entries), merged into one list per person.
 */
export function useCreatorTeam(campaignIds: number[]) {
  return useQueries({
    queries: campaignIds.map((campaignId) => ({
      queryKey: queryKeys.campaigns.team(campaignId),
      queryFn: () => getCampaignTeam(campaignId),
    })),
    combine: (results) => mergeTeams(results.map((result) => result.data ?? [])),
  });
}
