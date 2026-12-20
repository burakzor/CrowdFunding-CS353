import { basicFetch } from '@/lib/http/basic-fetch';

import {
  campaignPageSchema,
  type CampaignPageResponse,
  type ExploreCampaignsParams,
} from './schemas';

export function exploreCampaigns(params: ExploreCampaignsParams = {}): Promise<CampaignPageResponse> {
  const search = new URLSearchParams();
  if (params.q && params.q.trim()) search.set('q', params.q.trim());
  if (params.categoryId !== undefined && params.categoryId !== null) {
    search.set('categoryId', String(params.categoryId));
  }
  if (params.minProgress !== undefined && params.minProgress !== null) {
    search.set('minProgress', String(params.minProgress));
  }
  if (params.maxProgress !== undefined && params.maxProgress !== null) {
    search.set('maxProgress', String(params.maxProgress));
  }
  if (params.daysLeft !== undefined && params.daysLeft !== null) {
    search.set('daysLeft', String(params.daysLeft));
  }
  if (params.sort) search.set('sort', params.sort);
  if (params.page !== undefined) search.set('page', String(params.page));
  if (params.size !== undefined) search.set('size', String(params.size));

  const query = search.toString();
  return basicFetch<CampaignPageResponse>(`/api/campaigns${query ? `?${query}` : ''}`, {
    schema: campaignPageSchema,
  });
}
