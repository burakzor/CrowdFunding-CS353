import { z } from 'zod';

import { campaignResponseSchema } from '@/lib/campaigns/schemas';

export const reviewQueueSchema = z.array(campaignResponseSchema);

export const reviewPayloadSchema = z
  .object({
    approve: z.boolean(),
    reason: z.string().trim().nullable().optional(),
  })
  .refine((data) => data.approve || Boolean(data.reason && data.reason.trim().length > 0), {
    path: ['reason'],
    message: 'Enter a rejection reason — the creator will see it.',
  });
export type ReviewPayload = z.infer<typeof reviewPayloadSchema>;
