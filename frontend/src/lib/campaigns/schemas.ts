import { z } from 'zod';

import { pageResponseSchema } from '@/lib/http/parse-response';

/** Accepts JSON numbers or numeric strings (e.g. BigDecimal) without coercing null to 0. */
export const decimalNumberSchema = z.union([z.number(), z.string()]).transform((value) => Number(value));

export const campaignStatusSchema = z.enum([
  'DRAFT',
  'PENDING_REVIEW',
  'REJECTED',
  'LIVE',
  'SUCCESSFUL',
  'FAILED',
  'SUSPENDED',
]);
export type CampaignStatus = z.infer<typeof campaignStatusSchema>;

export const campaignResponseSchema = z.object({
  campaignId: z.number().int(),
  creatorId: z.number().int(),
  categoryId: z.number().int(),
  title: z.string(),
  description: z.string(),
  fundingGoal: decimalNumberSchema,
  status: campaignStatusSchema,
  deadline: z.string().nullable(),
  currentAmount: decimalNumberSchema,
  backerCount: z.number().int(),
  progressPct: z.number().int(),
  daysLeft: z.number().int().nullable(),
  category: z.string(),
  parentCategory: z.string().nullable(),
  creatorName: z.string(),
  bio: z.string().nullable(),
  campaignCount: z.number().int(),
  rejectionReason: z.string().nullable(),
});
export type CampaignApiResponse = z.infer<typeof campaignResponseSchema>;

export const campaignPageSchema = pageResponseSchema(campaignResponseSchema);
export type CampaignPageResponse = z.infer<typeof campaignPageSchema>;

export const campaignSortSchema = z.enum(['NEWEST', 'ENDING_SOON', 'MOST_FUNDED']);
export type CampaignSort = z.infer<typeof campaignSortSchema>;

export interface ExploreCampaignsParams {
  q?: string;
  categoryId?: number | null;
  minProgress?: number | null;
  maxProgress?: number | null;
  daysLeft?: 3 | 7 | 14 | 30 | null;
  sort?: CampaignSort;
  page?: number;
  size?: number;
}
