import { z } from 'zod';

import { campaignStatusSchema } from '@/app/(member-layout)/_lib/schemas';
import { dateTimeSchema, moneySchema } from '@/lib/http/schemas';

/** `CampaignResponse` from GET /api/creators/{id}/campaigns (LIVE first, then SUCCESSFUL and FAILED). */
export const creatorCampaignSchema = z.object({
  campaignId: z.number(),
  title: z.string(),
  description: z.string(),
  status: campaignStatusSchema,
  fundingGoal: moneySchema,
  currentAmount: moneySchema,
  deadline: dateTimeSchema.nullable(),
  daysLeft: z.number().nullable(),
  creatorName: z.string(),
});
export type CreatorCampaignResponse = z.infer<typeof creatorCampaignSchema>;

export const creatorCampaignListSchema = z.array(creatorCampaignSchema);
