import { z } from 'zod';

import { campaignStatusSchema, pledgeSchema } from '@/app/(member-layout)/_lib/schemas';
import { dateTimeSchema, localDateSchema, moneySchema } from '@/lib/http/schemas';

/*
 * The campaign, tier and region schemas use `looseObject`: their query keys are shared with the
 * campaign page, so the cached payload keeps every field the backend sent, not just the ones read here.
 */

/** `CampaignResponse` from GET /api/campaigns/{id} (the fields the pledge flow reads). */
export const pledgeCampaignSchema = z.looseObject({
  campaignId: z.number(),
  creatorId: z.number(),
  title: z.string(),
  status: campaignStatusSchema,
  fundingGoal: moneySchema,
  deadline: dateTimeSchema.nullable(),
  currentAmount: moneySchema,
  backerCount: z.number(),
  creatorName: z.string(),
});
export type PledgeCampaign = z.infer<typeof pledgeCampaignSchema>;

export const tierItemSchema = z.looseObject({
  itemId: z.number(),
  quantity: z.number(),
  name: z.string(),
  itemType: z.string(),
});
export type TierItem = z.infer<typeof tierItemSchema>;

/** `TierResponse` from GET /api/campaigns/{id}/tiers?regionId= (shipping fields are for that region). */
export const tierSchema = z.looseObject({
  tierNo: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  minAmount: moneySchema,
  quantityLimit: z.number().nullable(),
  remainingQuantity: z.number().nullable(),
  items: z.array(tierItemSchema),
  backerCount: z.number(),
  shipsToRegion: z.boolean(),
  shippingCost: moneySchema.nullable(),
  estimatedDelivery: localDateSchema.nullable(),
});
export type Tier = z.infer<typeof tierSchema>;

/** `RegionResponse` from GET /api/regions. */
export const regionSchema = z.looseObject({ regionId: z.number(), name: z.string() });
export type Region = z.infer<typeof regionSchema>;

/** `DestinationResponse` from GET /api/pledges/shipping-options: only regions the tier ships to. */
export const shippingOptionSchema = z.object({
  regionId: z.number(),
  regionName: z.string(),
  shippingCost: moneySchema,
});
export type ShippingOption = z.infer<typeof shippingOptionSchema>;

/** `ReferrerResponse` from GET /api/pledges/referrers/{id}. */
export const referrerSchema = z.object({ referrerId: z.number(), referrerName: z.string() });
export type Referrer = z.infer<typeof referrerSchema>;

/** `PledgeRule` codes, in the order the backend checks them. */
export const PLEDGE_RULES = [
  'CAMPAIGN_NOT_LIVE',
  'TIER_NOT_SHIPPED',
  'SHIPPING_ADDRESS_REQUIRED',
  'AMOUNT_TOO_LOW',
  'TIER_SOLD_OUT',
  'OWN_CAMPAIGN',
  'ALREADY_PLEDGED',
  'INSUFFICIENT_BALANCE',
] as const;
export type PledgeRule = (typeof PLEDGE_RULES)[number];

/** `PledgeCheckResponse` from POST /api/pledges/check; `message` is null for passed checks. */
export const pledgeCheckSchema = z.object({
  valid: z.boolean(),
  checks: z.array(z.object({ code: z.string(), passed: z.boolean(), message: z.string().nullable() })),
});
export type PledgeCheckResult = z.infer<typeof pledgeCheckSchema>;

/** `PledgeConfirmationResponse` from POST /api/pledges. */
export const pledgeConfirmationSchema = z.object({
  pledge: pledgeSchema,
  currentAmount: moneySchema,
  backerCount: z.number(),
  progressPct: moneySchema,
  remainingQuantity: z.number().nullable(),
  /** Every unlocked goal of the campaign, not only the ones this pledge unlocked. */
  unlockedStretchGoals: z.array(
    z.object({
      goalNo: z.number(),
      description: z.string(),
      targetAmount: moneySchema,
      unlockedAt: dateTimeSchema.nullable(),
    }),
  ),
});
export type PledgeConfirmation = z.infer<typeof pledgeConfirmationSchema>;

/** `PledgeCheckRequest` / `PledgeRequest` bodies. */
export interface PledgeInput {
  campaignId: number;
  tierNo: number;
  regionId: number;
  amount: number;
}
