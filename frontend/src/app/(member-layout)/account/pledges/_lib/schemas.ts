import { z } from 'zod';

import { dateTimeSchema, localDateSchema } from '@/lib/http/schemas';

export const SURVEY_QUESTION_TYPES = ['SHORT_TEXT', 'LONG_TEXT', 'NUMBER', 'YES_NO', 'DATE'] as const;
export type SurveyQuestionType = (typeof SURVEY_QUESTION_TYPES)[number];

/** `BackerSurveyResponse` from GET /api/surveys/mine: a survey sent to one of the member's pledges. */
export const backerSurveySchema = z.object({
  campaignId: z.number(),
  campaignTitle: z.string(),
  surveyNo: z.number(),
  title: z.string(),
  dueDate: dateTimeSchema,
  /** False once the due date has passed; answers can no longer change. */
  open: z.boolean(),
  answered: z.boolean(),
  questions: z.array(
    z.object({
      questionNo: z.number(),
      text: z.string(),
      type: z.enum(SURVEY_QUESTION_TYPES),
      answer: z.string().nullable(),
    }),
  ),
});
export type BackerSurvey = z.infer<typeof backerSurveySchema>;

export const shipmentStatusSchema = z.enum(['PREPARING', 'SHIPPED', 'DELIVERED', 'LOST', 'RETURNED']);
export type ShipmentStatus = z.infer<typeof shipmentStatusSchema>;

/** `ShipmentResponse` from GET /api/shipments/mine (the fields a backer sees). */
export const myShipmentSchema = z.object({
  shipmentId: z.number(),
  campaignId: z.number(),
  campaignTitle: z.string(),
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
export type MyShipment = z.infer<typeof myShipmentSchema>;

export const reportStatusSchema = z.enum(['OPEN', 'IN_REVIEW', 'RESOLVED', 'REJECTED']);
export type ReportStatus = z.infer<typeof reportStatusSchema>;

/** `DeliveryReportResponse` from GET /api/delivery-reports/mine and POST /api/delivery-reports. */
export const myDeliveryReportSchema = z.object({
  reportId: z.number(),
  campaignId: z.number(),
  description: z.string(),
  reportDate: dateTimeSchema,
  status: reportStatusSchema,
  resolutionNote: z.string().nullable(),
  handledDate: dateTimeSchema.nullable(),
});
export type MyDeliveryReport = z.infer<typeof myDeliveryReportSchema>;

/** `CreateReportRequest.description`: 1–2000 characters. */
export const REPORT_MAX_LENGTH = 2000;

/** `SubmitAnswersRequest.answer`: at most 5000 characters. */
export const ANSWER_MAX_LENGTH = 5000;
