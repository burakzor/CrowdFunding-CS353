import type { CampaignApiResponse } from '@/lib/campaigns/schemas';
import { basicFetch } from '@/lib/http/basic-fetch';

import { reviewQueueSchema, type ReviewPayload } from './schemas';

export function getAdminReviewQueue(): Promise<CampaignApiResponse[]> {
  return basicFetch<CampaignApiResponse[]>('/api/admin/campaigns', {
    schema: reviewQueueSchema,
  });
}

export function reviewCampaign(campaignId: number, payload: ReviewPayload): Promise<void> {
  return basicFetch<void>(`/api/admin/campaigns/${campaignId}/review`, {
    method: 'POST',
    json: {
      approve: payload.approve,
      reason: payload.approve ? null : (payload.reason ?? null),
    },
  });
}

export function suspendCampaign(campaignId: number): Promise<void> {
  return basicFetch<void>(`/api/admin/campaigns/${campaignId}/suspend`, {
    method: 'POST',
  });
}
