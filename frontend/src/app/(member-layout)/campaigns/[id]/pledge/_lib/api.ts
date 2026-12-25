import { z } from 'zod';

import { pledgeSchema } from '@/app/(member-layout)/_lib/schemas';
import { basicFetch } from '@/lib/http/basic-fetch';

import {
  type PledgeInput,
  pledgeCampaignSchema,
  pledgeCheckSchema,
  pledgeConfirmationSchema,
  referrerSchema,
  regionSchema,
  shippingOptionSchema,
  tierSchema,
} from './schemas';

export function fetchCampaign(campaignId: number) {
  return basicFetch(`/api/campaigns/${campaignId}`, { schema: pledgeCampaignSchema });
}

export function fetchTiers(campaignId: number, regionId: number | null) {
  const query = regionId === null ? '' : `?regionId=${regionId}`;
  return basicFetch(`/api/campaigns/${campaignId}/tiers${query}`, { schema: z.array(tierSchema) });
}

export function fetchRegions() {
  return basicFetch('/api/regions', { schema: z.array(regionSchema) });
}

export function fetchShippingOptions(campaignId: number, tierNo: number) {
  return basicFetch(`/api/pledges/shipping-options?campaignId=${campaignId}&tierNo=${tierNo}`, {
    schema: z.array(shippingOptionSchema),
  });
}

export function fetchReferrer(referrerId: number, campaignId: number) {
  return basicFetch(`/api/pledges/referrers/${referrerId}?campaignId=${campaignId}`, { schema: referrerSchema });
}

export function fetchMyPledge(campaignId: number) {
  return basicFetch(`/api/pledges/${campaignId}`, { schema: pledgeSchema });
}

export function checkPledge(input: PledgeInput) {
  return basicFetch('/api/pledges/check', { method: 'POST', json: input, schema: pledgeCheckSchema });
}

export function confirmPledge(input: PledgeInput & { referrerId: number | null }) {
  return basicFetch('/api/pledges', { method: 'POST', json: input, schema: pledgeConfirmationSchema });
}
