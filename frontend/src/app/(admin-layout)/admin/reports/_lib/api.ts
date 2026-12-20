import { z } from 'zod';

import { basicFetch } from '@/lib/http/basic-fetch';

import { creatorRecordSchema, deliveryReportSchema, type ReportStatus } from './schemas';

/** Every delivery report (no status filter: the board filters and counts on the client). */
export function fetchDeliveryReports() {
  return basicFetch('/api/admin/delivery-reports', { schema: z.array(deliveryReportSchema) });
}

export interface HandleReportInput {
  reportId: number;
  status: ReportStatus;
  resolutionNote?: string;
}

/** OPEN → IN_REVIEW, RESOLVED or REJECTED; IN_REVIEW → RESOLVED or REJECTED. */
export function handleDeliveryReport({ reportId, ...body }: HandleReportInput) {
  return basicFetch(`/api/admin/delivery-reports/${reportId}`, {
    method: 'PATCH',
    json: body,
    schema: deliveryReportSchema,
  });
}

export function fetchCreatorRecords() {
  return basicFetch('/api/admin/analytics/creators', { schema: z.array(creatorRecordSchema) });
}
