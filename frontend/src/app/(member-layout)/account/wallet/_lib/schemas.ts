import { z } from 'zod';

import { dateTimeSchema, moneySchema } from '@/lib/http/schemas';

/** `WalletHoldResponse` from GET /api/wallet/holds: money held for a pledge until its deadline. */
export const walletHoldSchema = z.object({
  campaignId: z.number(),
  campaignTitle: z.string(),
  deadline: dateTimeSchema,
  daysLeft: z.number(),
  amount: moneySchema,
  pledgeDate: dateTimeSchema,
});
export type WalletHold = z.infer<typeof walletHoldSchema>;
