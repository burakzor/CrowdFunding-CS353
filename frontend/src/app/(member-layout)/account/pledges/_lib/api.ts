import { z } from 'zod';

import { basicFetch } from '@/lib/http/basic-fetch';

import { backerSurveySchema, myDeliveryReportSchema, myShipmentSchema } from './schemas';

export function fetchMySurveys() {
  return basicFetch('/api/surveys/mine', { schema: z.array(backerSurveySchema) });
}

export interface SurveyAnswersInput {
  campaignId: number;
  surveyNo: number;
  answers: { questionNo: number; answer: string }[];
}

/** Saves or replaces every answer of one survey (all questions are required). */
export function submitSurveyAnswers({ campaignId, surveyNo, answers }: SurveyAnswersInput) {
  return basicFetch(`/api/surveys/${campaignId}/${surveyNo}/answers`, { method: 'PUT', json: { answers } });
}

export function fetchMyShipments() {
  return basicFetch('/api/shipments/mine', { schema: z.array(myShipmentSchema) });
}

export function fetchMyDeliveryReports() {
  return basicFetch('/api/delivery-reports/mine', { schema: z.array(myDeliveryReportSchema) });
}

export function createDeliveryReport(input: { campaignId: number; description: string }) {
  return basicFetch('/api/delivery-reports', { method: 'POST', json: input, schema: myDeliveryReportSchema });
}
