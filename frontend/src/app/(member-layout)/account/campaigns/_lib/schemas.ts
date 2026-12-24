import { z } from 'zod';

import { campaignStatusSchema } from '@/app/(member-layout)/_lib/schemas';
import { dateTimeSchema, localDateSchema, moneySchema } from '@/lib/http/schemas';

/** `CampaignResponse` from GET /api/me/campaigns. */
export const myCampaignSchema = z.looseObject({
  campaignId: z.number(),
  creatorId: z.number(),
  title: z.string(),
  description: z.string().nullable(),
  fundingGoal: moneySchema,
  status: campaignStatusSchema,
  deadline: dateTimeSchema.nullable(),
  currentAmount: moneySchema,
  backerCount: z.number(),
  progressPct: z.number(),
  daysLeft: z.number().nullable(),
  rejectionReason: z.string().nullable(),
});
export type MyCampaign = z.infer<typeof myCampaignSchema>;

/** `CampaignAnalyticsResponse` from GET /api/analytics/campaigns/{id}; `payout` is null until funded. */
export const campaignAnalyticsSchema = z.object({
  campaignId: z.number(),
  title: z.string(),
  status: z.string(),
  fundingGoal: moneySchema,
  currentAmount: moneySchema,
  progressPct: z.number(),
  backerCount: z.number(),
  averagePledge: moneySchema.nullable(),
  referredPledges: z.number(),
  referredAmount: moneySchema,
  payout: z
    .object({ gross: moneySchema, platformFee: moneySchema, net: moneySchema, paidAt: dateTimeSchema.nullable() })
    .nullable(),
  tiers: z.array(z.object({ tierNo: z.number(), title: z.string(), backerCount: z.number(), amount: moneySchema })),
  days: z.array(z.object({ day: localDateSchema, pledgeCount: z.number(), amount: moneySchema })),
});
export type CampaignAnalytics = z.infer<typeof campaignAnalyticsSchema>;
export type CampaignPayout = NonNullable<CampaignAnalytics['payout']>;
export type AnalyticsTier = CampaignAnalytics['tiers'][number];

/** `ReferralAnalyticsResponse` from GET /api/analytics/referrals: credit the member earned by referring. */
export const referralAnalyticsSchema = z.object({
  referredPledges: z.number(),
  earnedCredit: moneySchema,
  pendingCredit: moneySchema,
  campaigns: z.array(
    z.object({
      campaignId: z.number(),
      campaignTitle: z.string(),
      campaignStatus: z.string(),
      referredPledges: z.number(),
      referredAmount: moneySchema,
      earnedCredit: moneySchema,
      pendingCredit: moneySchema,
    }),
  ),
});
export type ReferralAnalytics = z.infer<typeof referralAnalyticsSchema>;

export const SURVEY_QUESTION_TYPES = ['SHORT_TEXT', 'LONG_TEXT', 'NUMBER', 'YES_NO', 'DATE'] as const;
export type SurveyQuestionType = (typeof SURVEY_QUESTION_TYPES)[number];

/** `SurveyResponse` from GET /api/surveys?campaignId= and POST /api/surveys. */
export const surveySchema = z.object({
  campaignId: z.number(),
  tierNo: z.number(),
  tierTitle: z.string(),
  surveyNo: z.number(),
  title: z.string(),
  createdAt: dateTimeSchema,
  dueDate: dateTimeSchema,
  questionCount: z.number(),
  answeredCount: z.number(),
  recipientCount: z.number(),
});
export type Survey = z.infer<typeof surveySchema>;

/** `SurveyAnswersResponse` from GET /api/surveys/{campaignId}/{tierNo}/{surveyNo}/answers. */
export const surveyAnswersSchema = z.object({
  survey: surveySchema,
  questions: z.array(z.object({ questionNo: z.number(), text: z.string(), type: z.string() })),
  backers: z.array(
    z.object({
      backerId: z.number(),
      backerName: z.string(),
      answers: z.array(z.object({ questionNo: z.number(), answer: z.string() })),
    }),
  ),
});
export type SurveyAnswers = z.infer<typeof surveyAnswersSchema>;

/** `CreateSurveyRequest`: title ≤ 100, a future due date, 1–50 questions of ≤ 1000 characters. */
export const SURVEY_LIMITS = { title: 100, question: 1000, minQuestions: 1, maxQuestions: 50 } as const;

export const shipmentStatusSchema = z.enum(['PREPARING', 'SHIPPED', 'DELIVERED', 'LOST', 'RETURNED']);
export type ShipmentStatus = z.infer<typeof shipmentStatusSchema>;

/** `ShipmentResponse` from GET /api/shipments?campaignId=, POST /api/shipments and PATCH /api/shipments/{id}. */
export const shipmentSchema = z.object({
  shipmentId: z.number(),
  campaignId: z.number(),
  backerId: z.number(),
  backerName: z.string(),
  tierTitle: z.string(),
  regionName: z.string(),
  carrier: z.string().nullable(),
  trackingNo: z.string().nullable(),
  shipDate: localDateSchema.nullable(),
  deliveredAt: dateTimeSchema.nullable(),
  status: shipmentStatusSchema,
  estimatedDelivery: localDateSchema.nullable(),
  late: z.boolean(),
});
export type Shipment = z.infer<typeof shipmentSchema>;

/** `UpdateShipmentRequest`: carrier ≤ 50 and tracking number ≤ 60 characters, both optional. */
export const SHIPMENT_LIMITS = { carrier: 50, trackingNo: 60 } as const;
