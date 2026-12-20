import { z } from 'zod';

import { AppError } from '@/lib/http/app-error';
import { basicFetch } from '@/lib/http/basic-fetch';

import { campaignResponseSchema, decimalNumberSchema, type CampaignApiResponse } from './schemas';

export const stretchGoalResponseSchema = z.object({
  goalNo: z.number().int(),
  description: z.string(),
  targetAmount: decimalNumberSchema,
  unlockedAt: z.string().nullable(),
  state: z.enum(['UNLOCKED', 'NEXT', 'LOCKED']),
  amountToGo: decimalNumberSchema.nullable(),
});
export type StretchGoalApiResponse = z.infer<typeof stretchGoalResponseSchema>;

export const teamMemberResponseSchema = z.object({
  userId: z.number().int(),
  fullName: z.string(),
  role: z.string(),
  joinedDate: z.string(),
});
export type TeamMemberApiResponse = z.infer<typeof teamMemberResponseSchema>;

export const eligibilityResponseSchema = z.object({
  campaignIsLive: z.boolean(),
  notOwnerOrTeam: z.boolean(),
});
export type EligibilityApiResponse = z.infer<typeof eligibilityResponseSchema>;

export const tierItemResponseSchema = z.object({
  itemId: z.number().int(),
  quantity: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  itemType: z.enum(['PHYSICAL', 'DIGITAL']),
});
export type TierItemApiResponse = z.infer<typeof tierItemResponseSchema>;

export const tierResponseSchema = z.object({
  tierNo: z.number().int(),
  title: z.string(),
  description: z.string().nullable(),
  minAmount: decimalNumberSchema,
  quantityLimit: z.number().int().nullable(),
  remainingQuantity: z.number().int().nullable(),
  items: z.array(tierItemResponseSchema),
  backerCount: z.number().int(),
  shipsToRegion: z.boolean(),
  shippingCost: decimalNumberSchema.nullable(),
  estimatedDelivery: z.string().nullable(),
});
export type TierApiResponse = z.infer<typeof tierResponseSchema>;

const stretchGoalListSchema = z.array(stretchGoalResponseSchema);
const teamMemberListSchema = z.array(teamMemberResponseSchema);
const tierListSchema = z.array(tierResponseSchema);

export function getCampaignDetail(campaignId: number): Promise<CampaignApiResponse> {
  return basicFetch<CampaignApiResponse>(`/api/campaigns/${campaignId}`, {
    schema: campaignResponseSchema,
  });
}

export function getCampaignGoals(campaignId: number): Promise<StretchGoalApiResponse[]> {
  return basicFetch<StretchGoalApiResponse[]>(`/api/campaigns/${campaignId}/goals`, {
    schema: stretchGoalListSchema,
  });
}

export function getCampaignTeam(campaignId: number): Promise<TeamMemberApiResponse[]> {
  return basicFetch<TeamMemberApiResponse[]>(`/api/campaigns/${campaignId}/team`, {
    schema: teamMemberListSchema,
  });
}

export async function getCampaignEligibility(campaignId: number): Promise<EligibilityApiResponse | null> {
  try {
    return await basicFetch<EligibilityApiResponse>(`/api/campaigns/${campaignId}/eligibility`, {
      schema: eligibilityResponseSchema,
    });
  } catch (error) {
    if (AppError.is(error) && (error.status === 401 || error.status === 403)) {
      return null;
    }
    throw error;
  }
}

export function getCampaignTiers(campaignId: number, regionId?: number | null): Promise<TierApiResponse[]> {
  const query = regionId !== undefined && regionId !== null ? `?regionId=${regionId}` : '';
  return basicFetch<TierApiResponse[]>(`/api/campaigns/${campaignId}/tiers${query}`, {
    schema: tierListSchema,
  });
}
