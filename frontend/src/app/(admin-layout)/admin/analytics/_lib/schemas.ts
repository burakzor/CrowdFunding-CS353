import { z } from 'zod';

import { moneySchema, nullableMoneySchema } from '@/lib/http/schemas';

/** `PlatformOverviewResponse` from GET /api/admin/analytics/overview. Rates are null with nothing to measure. */
export const platformOverviewSchema = z.object({
  endedCampaigns: z.number(),
  successfulCampaigns: z.number(),
  successRate: nullableMoneySchema,
  pledgeCount: z.number(),
  averagePledge: nullableMoneySchema,
  deliveries: z.number(),
  lateDeliveries: z.number(),
  lateRate: nullableMoneySchema,
});
export type PlatformOverview = z.infer<typeof platformOverviewSchema>;

/** `CategoryStatsResponse` from GET /api/admin/analytics/categories?from=&to=. */
export const categoryStatsSchema = z.object({
  categoryId: z.number(),
  categoryName: z.string(),
  parentName: z.string().nullable(),
  endedCampaigns: z.number(),
  successfulCampaigns: z.number(),
  successRate: nullableMoneySchema,
  pledgeCount: z.number(),
  averagePledge: nullableMoneySchema,
});
export type CategoryStats = z.infer<typeof categoryStatsSchema>;

/** `TopCreatorResponse` from GET /api/admin/analytics/top-creators?from=&to=&limit=. */
export const topCreatorSchema = z.object({
  creatorId: z.number(),
  creatorName: z.string(),
  fundedCampaigns: z.number(),
  backerCount: z.number(),
  raised: moneySchema,
});
export type TopCreator = z.infer<typeof topCreatorSchema>;

/** `TopReferrerResponse` from GET /api/admin/analytics/top-referrers?from=&to=&limit=. */
export const topReferrerSchema = z.object({
  referrerId: z.number(),
  referrerName: z.string(),
  referredPledges: z.number(),
  referredAmount: moneySchema,
  earnedCredit: moneySchema,
});
export type TopReferrer = z.infer<typeof topReferrerSchema>;

/** `YYYY-MM-DD` bounds; empty means open-ended. */
export interface AnalyticsPeriod {
  from: string;
  to: string;
}
