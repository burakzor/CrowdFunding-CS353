import { z } from 'zod';

import { decimalNumberSchema } from '@/lib/campaigns/schemas';

import { campaignLengthDays, isValidIsoDate, MAX_CAMPAIGN_DAYS, MIN_CAMPAIGN_DAYS } from './utils';

export const MAX_MONEY_AMOUNT = 9_999_999_999.99;
export const MAX_WEIGHT_KG = 999_999.99;
export const MAX_INT32 = 2_147_483_647;

const MIN_CAMPAIGN_DURATION_MS = 24 * 60 * 60 * 1000;
const MAX_CAMPAIGN_DURATION_MS = 60 * 24 * 60 * 60 * 1000;

/** Returns true when `value` is a finite number with at most 2 decimal places. */
export function hasAtMostTwoDecimals(value: number): boolean {
  if (!Number.isFinite(value)) return false;
  return /^\d+(\.\d{1,2})?$/.test(String(Math.abs(value)));
}

/** Accepts only `http:` or `https:` URLs with a non-empty hostname (blocks `javascript:`, `data:`, `vbscript:`, etc.). */
export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export function isDeliveryAfterDeadline(estimatedDeliveryDate: string, campaignDeadline: string): boolean {
  if (!isValidIsoDate(estimatedDeliveryDate) || !isValidIsoDate(campaignDeadline)) return false;
  return estimatedDeliveryDate > campaignDeadline;
}

export const campaignCreatedSchema = z.object({ campaignId: z.number().int() });
export const goalCreatedSchema = z.object({ goalNo: z.number().int() });
export const itemCreatedSchema = z.object({ itemId: z.number().int() });
export const tierCreatedSchema = z.object({ tierNo: z.number().int() });

export const shippingResponseSchema = z.object({
  regionId: z.number().int(),
  cost: decimalNumberSchema,
  estimatedDeliveryDate: z.string(),
});

export const itemResponseSchema = z.object({
  itemId: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  weight: decimalNumberSchema.nullable(),
  link: z.string().nullable(),
  shipping: z.array(shippingResponseSchema),
});
export type DraftItemApiResponse = z.infer<typeof itemResponseSchema>;
export const itemListSchema = z.array(itemResponseSchema);

export const campaignBasicsFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Campaign title is required').max(120, 'Title must be 120 characters or fewer'),
    description: z.string().trim().min(1, 'Description is required'),
    categoryId: z.number().int().positive('Choose a category'),
    fundingGoal: z
      .number({ message: 'Enter a valid funding goal' })
      .positive('Funding goal must be greater than 0')
      .max(MAX_MONEY_AMOUNT, 'Funding goal cannot exceed $9,999,999,999.99')
      .refine(hasAtMostTwoDecimals, 'Funding goal can have at most 2 decimal places'),
    deadlineDate: z.string().refine(isValidIsoDate, 'Choose a valid deadline date'),
  })
  .refine(
    (data) => {
      const today = new Date().toISOString().slice(0, 10);
      const days = campaignLengthDays(today, data.deadlineDate);
      const deadlineMs = Date.parse(`${data.deadlineDate}T23:59:59Z`);
      return days !== null && days >= MIN_CAMPAIGN_DAYS && deadlineMs - Date.now() >= MIN_CAMPAIGN_DURATION_MS;
    },
    { path: ['deadlineDate'], message: 'Deadline must be at least 1 day (24 hours) from today' },
  )
  .refine(
    (data) => {
      const today = new Date().toISOString().slice(0, 10);
      const days = campaignLengthDays(today, data.deadlineDate);
      const deadlineMs = Date.parse(`${data.deadlineDate}T23:59:59Z`);
      return days !== null && days <= MAX_CAMPAIGN_DAYS && deadlineMs - Date.now() <= MAX_CAMPAIGN_DURATION_MS;
    },
    { path: ['deadlineDate'], message: `Campaign duration cannot exceed ${MAX_CAMPAIGN_DAYS} days from today` },
  );
export type CampaignBasicsFormValues = z.infer<typeof campaignBasicsFormSchema>;

export const shippingRuleSchema = z.object({
  regionId: z.number().int().positive('Select a region'),
  cost: z
    .number({ message: 'Enter a valid shipping cost' })
    .min(0, 'Shipping cost cannot be negative')
    .max(MAX_MONEY_AMOUNT, 'Shipping cost cannot exceed $9,999,999,999.99')
    .refine(hasAtMostTwoDecimals, 'Shipping cost can have at most 2 decimal places'),
  estimatedDeliveryDate: z.string().refine(isValidIsoDate, 'Choose a valid estimated delivery date'),
});

export const rewardItemFormSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('PHYSICAL'),
    name: z.string().trim().min(1, 'Item name is required').max(100, 'Max 100 characters'),
    description: z.string().trim().optional().default(''),
    weight: z
      .number({ message: 'Enter a valid weight' })
      .positive('Weight must be greater than 0')
      .max(MAX_WEIGHT_KG, 'Weight cannot exceed 999,999.99 kg')
      .refine(hasAtMostTwoDecimals, 'Weight can have at most 2 decimal places'),
    shipping: z.array(shippingRuleSchema).min(1, 'Add at least one shipping region for a physical item'),
  }),
  z.object({
    kind: z.literal('DIGITAL'),
    name: z.string().trim().min(1, 'Item name is required').max(100, 'Max 100 characters'),
    description: z.string().trim().optional().default(''),
    link: z
      .string()
      .trim()
      .min(1, 'Enter a valid download URL (http:// or https://)')
      .refine(isSafeHttpUrl, 'Download URL must be a valid http:// or https:// URL'),
  }),
]);
export type RewardItemFormValues = z.infer<typeof rewardItemFormSchema>;

export const rewardTierFormSchema = z.object({
  title: z.string().trim().min(1, 'Tier title is required').max(100, 'Max 100 characters'),
  description: z.string().trim().optional().default(''),
  minAmount: z
    .number({ message: 'Enter a valid minimum pledge' })
    .positive('Minimum pledge must be greater than 0')
    .max(MAX_MONEY_AMOUNT, 'Minimum pledge cannot exceed $9,999,999,999.99')
    .refine(hasAtMostTwoDecimals, 'Minimum pledge can have at most 2 decimal places'),
  quantityLimit: z
    .number({ message: 'Quantity limit must be a whole number' })
    .int('Quantity limit must be a whole number')
    .positive('Quantity limit must be positive')
    .max(MAX_INT32, 'Quantity limit is too large')
    .nullable(),
  items: z
    .array(
      z.object({
        itemId: z.number().int().positive(),
        quantity: z
          .number({ message: 'Quantity must be a whole number' })
          .int('Quantity must be a whole number')
          .positive('Quantity must be at least 1')
          .max(MAX_INT32, 'Quantity is too large'),
      }),
    )
    .min(1, 'Select at least one reward item for this tier'),
});
export type RewardTierFormValues = z.infer<typeof rewardTierFormSchema>;

export const stretchGoalFormSchema = z.object({
  targetAmount: z
    .number({ message: 'Enter a valid target amount' })
    .positive('Target amount must be greater than 0')
    .max(MAX_MONEY_AMOUNT, 'Target amount cannot exceed $9,999,999,999.99')
    .refine(hasAtMostTwoDecimals, 'Target amount can have at most 2 decimal places'),
  description: z.string().trim().min(1, 'Describe what backers unlock'),
});
export type StretchGoalFormValues = z.infer<typeof stretchGoalFormSchema>;

export const teamRoleSchema = z.enum(['MANAGER', 'DESIGNER', 'ENGINEER', 'MARKETER', 'DEVELOPER', 'OTHER']);
export type TeamRoleValue = z.infer<typeof teamRoleSchema>;

export const invitationCandidateSchema = z.object({
  memberId: z.number().int(),
  userName: z.string(),
});
export type InvitationCandidate = z.infer<typeof invitationCandidateSchema>;
export const invitationCandidateListSchema = z.array(invitationCandidateSchema);

export const invitationResponseSchema = z.object({
  campaignId: z.number().int(),
  title: z.string(),
  memberId: z.number().int(),
  role: z.string(),
  status: z.string(),
});
export type InvitationApiResponse = z.infer<typeof invitationResponseSchema>;

export const pendingInvitationSchema = z.object({
  memberId: z.number().int(),
  userName: z.string(),
  fullName: z.string(),
  role: z.string(),
  invitedAt: z.string(),
});
export type PendingInvitationApiResponse = z.infer<typeof pendingInvitationSchema>;
export const pendingInvitationListSchema = z.array(pendingInvitationSchema);

export const inviteMemberFormSchema = z.object({
  memberId: z.number().int().positive('Select a member from search results'),
  role: teamRoleSchema,
});
export type InviteMemberFormValues = z.infer<typeof inviteMemberFormSchema>;
