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

/**
 * The "Add funds" amount as typed, validated like `DepositRequest` before it is sent. The text is
 * checked (not the parsed float, where `10.07 * 100 !== 1007`), so -50 and 10.999 are rejected.
 */
export const depositAmountSchema = z
  .string()
  .trim()
  .min(1, 'Enter an amount.')
  .regex(/^-?(\d+\.?\d*|\.\d+)$/, 'Enter a number.')
  .refine((value) => !value.startsWith('-'), 'Enter an amount above $0.')
  .refine((value) => !/\.\d{3,}$/.test(value), 'Use at most two decimals (cents).')
  .transform(Number)
  .pipe(z.number().positive('Enter an amount above $0.').max(MAX_DEPOSIT, 'That amount is too large.'));
