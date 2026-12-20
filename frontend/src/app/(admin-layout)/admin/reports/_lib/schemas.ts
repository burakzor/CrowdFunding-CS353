import { z } from 'zod';

import { dateTimeSchema, localDateSchema, nullableMoneySchema } from '@/lib/http/schemas';

export const REPORT_STATUSES = ['OPEN', 'IN_REVIEW', 'RESOLVED', 'REJECTED'] as const;
export const reportStatusSchema = z.enum(REPORT_STATUSES);
export type ReportStatus = z.infer<typeof reportStatusSchema>;

/** `DeliveryReportResponse` from GET /api/admin/delivery-reports and PATCH /api/admin/delivery-reports/{id}. */
export const deliveryReportSchema = z.object({
  reportId: z.number(),
  campaignId: z.number(),
  campaignTitle: z.string(),
  creatorName: z.string(),
  backerId: z.number(),
  backerName: z.string(),
  description: z.string(),
  reportDate: dateTimeSchema,
  status: reportStatusSchema,
  resolutionNote: z.string().nullable(),
  handledDate: dateTimeSchema.nullable(),
  /** Null when no shipment was created for the pledge. */
  shipmentStatus: z.string().nullable(),
  carrier: z.string().nullable(),
  trackingNo: z.string().nullable(),
  deliveredAt: dateTimeSchema.nullable(),
  estimatedDelivery: localDateSchema.nullable(),
  late: z.boolean(),
});
export type DeliveryReport = z.infer<typeof deliveryReportSchema>;

/** `HandleReportRequest.resolutionNote`: optional, at most 2000 characters, shown to the backer. */
export const RESOLUTION_NOTE_MAX = 2000;

/** `CreatorRecordResponse` from GET /api/admin/analytics/creators, least reliable first. */
export const creatorRecordSchema = z.object({
  creatorId: z.number(),
  creatorName: z.string(),
  endedCampaigns: z.number(),
  successfulCampaigns: z.number(),
  successRate: nullableMoneySchema,
  deliveries: z.number(),
  lateDeliveries: z.number(),
  lateRate: nullableMoneySchema,
  confirmedReports: z.number(),
  /** Null before the creator's first campaign ends. */
  reliability: z.number().nullable(),
});
export type CreatorRecord = z.infer<typeof creatorRecordSchema>;
