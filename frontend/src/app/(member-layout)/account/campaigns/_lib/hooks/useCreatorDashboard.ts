'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import {
  createShipments,
  createSurvey,
  fetchCampaignAnalytics,
  fetchCampaignShipments,
  fetchCampaignSurveys,
  fetchMyCampaigns,
  fetchReferralAnalytics,
  fetchSurveyAnswers,
  updateShipment,
} from '../api';
import type { Shipment } from '../schemas';

export function useMyCampaigns() {
  return useQuery({ queryKey: queryKeys.me.campaigns, queryFn: fetchMyCampaigns });
}

export function useCampaignAnalytics(campaignId: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.analytics.campaign(campaignId),
    queryFn: () => fetchCampaignAnalytics(campaignId),
    enabled,
  });
}

export function useReferralAnalytics() {
  return useQuery({ queryKey: queryKeys.analytics.referrals, queryFn: fetchReferralAnalytics });
}

export function useCampaignSurveys(campaignId: number) {
  return useQuery({
    queryKey: queryKeys.surveys.byCampaign(campaignId),
    queryFn: () => fetchCampaignSurveys(campaignId),
  });
}

export function useSurveyAnswers(campaignId: number, tierNo: number, surveyNo: number) {
  return useQuery({
    queryKey: queryKeys.surveys.answers(campaignId, tierNo, surveyNo),
    queryFn: () => fetchSurveyAnswers(campaignId, tierNo, surveyNo),
  });
}

export function useCreateSurvey() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSurvey,
    onSuccess: (survey) =>
      void queryClient.invalidateQueries({ queryKey: queryKeys.surveys.byCampaign(survey.campaignId) }),
  });
}

export function useCampaignShipments(campaignId: number) {
  return useQuery({
    queryKey: queryKeys.shipments.byCampaign(campaignId),
    queryFn: () => fetchCampaignShipments(campaignId),
  });
}

export function useCreateShipments() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createShipments,
    onSuccess: (shipments, campaignId) => {
      queryClient.setQueryData(queryKeys.shipments.byCampaign(campaignId), shipments);
    },
  });
}

export function useUpdateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateShipment,
    onSuccess: (shipment) => {
      queryClient.setQueryData<Shipment[]>(queryKeys.shipments.byCampaign(shipment.campaignId), (list) =>
        list?.map((row) => (row.shipmentId === shipment.shipmentId ? shipment : row)),
      );
    },
  });
}
