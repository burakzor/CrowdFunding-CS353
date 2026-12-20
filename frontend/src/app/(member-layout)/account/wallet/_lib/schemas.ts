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

/** The largest deposit NUMERIC(12,2) can hold (`DepositRequest`: 10 integer digits, 2 decimals). */
const MAX_DEPOSIT = 9_999_999_999.99;

/** The "Add funds" amount, validated like `DepositRequest` before it is sent. */
export const depositAmountSchema = z.coerce
  .number({ error: 'Enter an amount.' })
  .positive('Enter an amount above $0.')
  .max(MAX_DEPOSIT, 'That amount is too large.')
  .refine((value) => Math.round(value * 100) === value * 100, 'Use at most two decimals (cents).');
