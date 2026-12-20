import { z } from 'zod';

import { basicFetch } from '@/lib/http/basic-fetch';

import {
  campaignAnalyticsSchema,
  myCampaignSchema,
  referralAnalyticsSchema,
  type ShipmentStatus,
  shipmentSchema,
  type SurveyQuestionType,
  surveyAnswersSchema,
  surveySchema,
} from './schemas';

export function fetchMyCampaigns() {
  return basicFetch('/api/me/campaigns', { schema: z.array(myCampaignSchema) });
}

export function fetchCampaignAnalytics(campaignId: number) {
  return basicFetch(`/api/analytics/campaigns/${campaignId}`, { schema: campaignAnalyticsSchema });
}

export function fetchReferralAnalytics() {
  return basicFetch('/api/analytics/referrals', { schema: referralAnalyticsSchema });
}

export function fetchCampaignSurveys(campaignId: number) {
  return basicFetch(`/api/surveys?campaignId=${campaignId}`, { schema: z.array(surveySchema) });
}

export function fetchSurveyAnswers(campaignId: number, tierNo: number, surveyNo: number) {
  return basicFetch(`/api/surveys/${campaignId}/${tierNo}/${surveyNo}/answers`, { schema: surveyAnswersSchema });
}

export interface CreateSurveyInput {
  campaignId: number;
  tierNo: number;
  title: string;
  /** ISO date-time in the future. */
  dueDate: string;
  questions: { text: string; type: SurveyQuestionType }[];
}

export function createSurvey(input: CreateSurveyInput) {
  return basicFetch('/api/surveys', { method: 'POST', json: input, schema: surveySchema });
}

export function fetchCampaignShipments(campaignId: number) {
  return basicFetch(`/api/shipments?campaignId=${campaignId}`, { schema: z.array(shipmentSchema) });
}

/** Creates the missing shipments for every collected physical pledge; safe to call again. */
export function createShipments(campaignId: number) {
  return basicFetch('/api/shipments', { method: 'POST', json: { campaignId }, schema: z.array(shipmentSchema) });
}

export interface UpdateShipmentInput {
  shipmentId: number;
  status: ShipmentStatus;
  carrier?: string;
  trackingNo?: string;
}

export function updateShipment({ shipmentId, ...body }: UpdateShipmentInput) {
  return basicFetch(`/api/shipments/${shipmentId}`, { method: 'PATCH', json: body, schema: shipmentSchema });
}
