'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import {
  createDeliveryReport,
  fetchMyDeliveryReports,
  fetchMyShipments,
  fetchMySurveys,
  submitSurveyAnswers,
} from '../api';
import type { MyDeliveryReport } from '../schemas';

export function useMySurveys() {
  return useQuery({ queryKey: queryKeys.surveys.mine, queryFn: fetchMySurveys });
}

export function useSubmitSurveyAnswers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitSurveyAnswers,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.surveys.mine }),
  });
}

export function useMyShipments() {
  return useQuery({ queryKey: queryKeys.shipments.mine, queryFn: fetchMyShipments });
}

export function useMyDeliveryReports() {
  return useQuery({ queryKey: queryKeys.deliveryReports.mine, queryFn: fetchMyDeliveryReports });
}

export function useCreateDeliveryReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createDeliveryReport,
    onSuccess: (report) => {
      queryClient.setQueryData<MyDeliveryReport[]>(queryKeys.deliveryReports.mine, (reports) =>
        reports ? [report, ...reports] : [report],
      );
    },
  });
}
