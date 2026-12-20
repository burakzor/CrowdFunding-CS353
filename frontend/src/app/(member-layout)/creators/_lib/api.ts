import { basicFetch } from '@/lib/http/basic-fetch';

import { creatorCampaignListSchema, type CreatorCampaignResponse } from './schemas';

/** GET /api/creators/{id}/campaigns: the creator's public campaigns (404 CREATOR_NOT_FOUND for a non-creator). */
export function fetchCreatorCampaigns(creatorId: number): Promise<CreatorCampaignResponse[]> {
  return basicFetch(`/api/creators/${creatorId}/campaigns`, { schema: creatorCampaignListSchema });
}
