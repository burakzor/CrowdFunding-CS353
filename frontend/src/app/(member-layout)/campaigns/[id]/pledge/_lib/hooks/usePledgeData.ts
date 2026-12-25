'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchCampaign, fetchMyPledge, fetchReferrer, fetchRegions, fetchShippingOptions, fetchTiers } from '../api';

export function useCampaign(campaignId: number) {
  return useQuery({ queryKey: queryKeys.campaigns.detail(campaignId), queryFn: () => fetchCampaign(campaignId) });
}

/** Reward tiers; with a region, each tier's shipping cost and estimated delivery are for that region. */
export function useTiers(campaignId: number, regionId: number | null) {
  return useQuery({
    queryKey: queryKeys.campaigns.tiers(campaignId, regionId),
    queryFn: () => fetchTiers(campaignId, regionId),
    // Keep the previous region's tiers on screen while the next region loads.
    placeholderData: keepPreviousData,
  });
}

export function useRegions() {
  return useQuery({ queryKey: queryKeys.regions.all, queryFn: fetchRegions, staleTime: Infinity });
}

export function useShippingOptions(campaignId: number, tierNo: number | null) {
  return useQuery({
    queryKey: queryKeys.pledges.shippingOptions(campaignId, tierNo ?? 0),
    queryFn: () => fetchShippingOptions(campaignId, tierNo ?? 0),
    enabled: tierNo !== null,
  });
}

/** The member behind a `?ref=` link for this campaign; a broken or owner/team link shows no referral note. */
export function useReferrer(referrerId: number | null, campaignId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.pledges.referrer(referrerId ?? 0, campaignId),
    queryFn: () => fetchReferrer(referrerId ?? 0, campaignId),
    enabled: enabled && referrerId !== null,
    retry: false,
  });
}

/** The viewer's pledge on one campaign (GET /api/pledges/{campaignId}). */
export function useMyPledge(campaignId: number) {
  return useQuery({ queryKey: queryKeys.pledges.detail(campaignId), queryFn: () => fetchMyPledge(campaignId) });
}
