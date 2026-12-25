import { z } from 'zod';

import { dateTimeSchema, moneySchema } from '@/lib/http/schemas';

/*
 * Schemas for data the member header and several member domains share:
 * the wallet balance, the unread-notification count, follows and deadline reminders.
 */

/** `WalletResponse` from GET /api/wallet and POST /api/wallet/deposits. */
export const walletSchema = z.object({
  walletId: z.number(),
  balance: moneySchema,
  heldBalance: moneySchema,
  totalBalance: moneySchema,
});
export type Wallet = z.infer<typeof walletSchema>;

/** `UnreadCountResponse` from GET /api/notifications/unread-count. */
export const unreadCountSchema = z.object({ unread: z.number() });

/** `CreatorProfileResponse` from GET /api/creators/{creatorId}. */
export const creatorProfileSchema = z.object({
  userName: z.string(),
  fullName: z.string(),
  bio: z.string().nullable(),
  followerCount: z.number(),
  following: z.boolean(),
});
export type CreatorProfile = z.infer<typeof creatorProfileSchema>;

/** `ReminderResponse` from GET/PUT /api/reminders. */
export const reminderSchema = z.object({
  campaignId: z.number(),
  campaignTitle: z.string(),
  deadline: dateTimeSchema.nullable(),
  campaignStatus: z.string(),
  hoursBefore: z.number(),
  isSent: z.boolean(),
});
export type Reminder = z.infer<typeof reminderSchema>;

/** Campaigns last at most 60 days, so a reminder is 1–1440 hours before the deadline (`ReminderRequest`). */
export const MAX_REMINDER_HOURS = 1440;

/** The hours as typed; checked for emptiness first, because an empty string would coerce to 0. */
export const reminderHoursSchema = z
  .string()
  .trim()
  .min(1, 'Enter a number of hours.')
  .pipe(
    z.coerce
      .number<string>({ error: 'Enter a number of hours.' })
      .int('Use whole hours.')
      .min(1, 'At least 1 hour.')
      .max(MAX_REMINDER_HOURS, `At most ${MAX_REMINDER_HOURS} hours (60 days).`),
  );

/** The largest amount the backend accepts: 10 integer digits and 2 decimals, like NUMERIC(12,2). */
const MAX_AMOUNT = 9_999_999_999.99;

/**
 * A dollar amount as typed (deposits and pledges). The text is checked, not the parsed float, where
 * `10.07 * 100 !== 1007`, so -50 and 10.999 are rejected instead of being rounded.
 */
export const amountTextSchema = z
  .string()
  .trim()
  .min(1, 'Enter an amount.')
  // Turkish keypads only have a comma. "1,000" becomes 1.000 and is rejected below, not read as $1.
  .transform((value) => value.replace(',', '.'))
  .pipe(
    z
      .string()
      .regex(/^-?(\d+\.?\d*|\.\d+)$/, 'Enter a number such as 25 or 25.50.')
      .refine((value) => !value.startsWith('-'), 'Enter an amount above $0.')
      .refine((value) => !/\.\d{3,}$/.test(value), 'Use at most two decimals (cents).'),
  )
  .transform(Number)
  .pipe(z.number().positive('Enter an amount above $0.').max(MAX_AMOUNT, 'That amount is too large.'));

/** `CampaignStatus` on the backend. */
export const CAMPAIGN_STATUSES = [
  'DRAFT',
  'PENDING_REVIEW',
  'REJECTED',
  'LIVE',
  'SUCCESSFUL',
  'FAILED',
  'SUSPENDED',
] as const;
export const campaignStatusSchema = z.enum(CAMPAIGN_STATUSES);
export type CampaignStatus = z.infer<typeof campaignStatusSchema>;

export const pledgeStatusSchema = z.enum(['HELD', 'CAPTURED', 'REFUNDED']);
export type PledgeStatus = z.infer<typeof pledgeStatusSchema>;

/**
 * `PledgeResponse` from GET /api/pledges, GET /api/pledges/{campaignId} and POST /api/pledges.
 * Shared because My Pledges, the notifications reminder form and the pledge flow all read it.
 */
export const pledgeSchema = z.object({
  campaignId: z.number(),
  campaignTitle: z.string(),
  campaignStatus: campaignStatusSchema,
  deadline: dateTimeSchema.nullable(),
  tierNo: z.number(),
  tierTitle: z.string(),
  regionId: z.number(),
  regionName: z.string(),
  amount: moneySchema,
  pledgeDate: dateTimeSchema,
  status: pledgeStatusSchema,
  referrerName: z.string().nullable(),
  /** Empty until the pledge is collected. */
  downloads: z.array(z.object({ name: z.string(), link: z.string() })),
});
export type Pledge = z.infer<typeof pledgeSchema>;
