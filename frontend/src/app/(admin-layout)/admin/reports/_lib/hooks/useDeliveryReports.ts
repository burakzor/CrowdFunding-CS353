'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchCreatorRecords, fetchDeliveryReports, handleDeliveryReport } from '../api';
import type { DeliveryReport } from '../schemas';

const ALL_REPORTS = queryKeys.admin.deliveryReports(null);

export function useDeliveryReports() {
  return useQuery({ queryKey: ALL_REPORTS, queryFn: fetchDeliveryReports });
}

/** Changes a report's status; a resolved report also changes the creator's reliability score. */
export function useHandleDeliveryReport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: handleDeliveryReport,
    onSuccess: (report) => {
      queryClient.setQueryData<DeliveryReport[]>(ALL_REPORTS, (reports) =>
        reports?.map((row) => (row.reportId === report.reportId ? report : row)),
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.admin.analyticsCreators });
    },
  });
}

export function useCreatorRecords() {
  return useQuery({ queryKey: queryKeys.admin.analyticsCreators, queryFn: fetchCreatorRecords });
}
