'use client';

import { useQuery } from '@tanstack/react-query';

import {
  getCampaignDetail,
  getCampaignEligibility,
  getCampaignGoals,
  getCampaignTeam,
  getCampaignTiers,
} from '@/lib/campaigns/detail-api';
import { queryKeys } from '@/lib/http/query-keys';

export function useCampaignDetail(campaignId: number | null) {
  return useQuery({
    queryKey: queryKeys.campaigns.detail(campaignId ?? 0),
    queryFn: () => getCampaignDetail(campaignId!),
    enabled: campaignId !== null && Number.isInteger(campaignId) && campaignId > 0,
  });
}

export function useCampaignGoals(campaignId: number | null) {
  return useQuery({
    queryKey: queryKeys.campaigns.goals(campaignId ?? 0),
    queryFn: () => getCampaignGoals(campaignId!),
    enabled: campaignId !== null && Number.isInteger(campaignId) && campaignId > 0,
  });
}

export function useCampaignTeam(campaignId: number | null) {
  return useQuery({
    queryKey: queryKeys.campaigns.team(campaignId ?? 0),
    queryFn: () => getCampaignTeam(campaignId!),
    enabled: campaignId !== null && Number.isInteger(campaignId) && campaignId > 0,
  });
}

export function useCampaignEligibility(campaignId: number | null, enabled = true) {
  return useQuery({
    queryKey: queryKeys.campaigns.eligibility(campaignId ?? 0),
    queryFn: () => getCampaignEligibility(campaignId!),
    enabled: enabled && campaignId !== null && Number.isInteger(campaignId) && campaignId > 0,
  });
}

export function useCampaignTiers(campaignId: number | null, regionId?: number | null) {
  return useQuery({
    queryKey: queryKeys.campaigns.tiers(campaignId ?? 0, regionId),
    queryFn: () => getCampaignTiers(campaignId!, regionId),
    enabled: campaignId !== null && Number.isInteger(campaignId) && campaignId > 0,
  });
}
