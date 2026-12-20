import { basicFetch } from '@/lib/http/basic-fetch';

import {
  campaignCreatedSchema,
  goalCreatedSchema,
  invitationCandidateListSchema,
  invitationResponseSchema,
  itemCreatedSchema,
  itemListSchema,
  pendingInvitationListSchema,
  tierCreatedSchema,
  type DraftItemApiResponse,
  type InvitationApiResponse,
  type InvitationCandidate,
  type PendingInvitationApiResponse,
  type RewardItemFormValues,
  type RewardTierFormValues,
  type StretchGoalFormValues,
  type TeamRoleValue,
} from './schemas';

export interface SaveCampaignPayload {
  title: string;
  description: string;
  categoryId: number;
  fundingGoal: number;
  deadline: string;
}

export function createCampaignDraft(payload: SaveCampaignPayload): Promise<{ campaignId: number }> {
  return basicFetch<{ campaignId: number }>('/api/campaigns', {
    method: 'POST',
    json: payload,
    schema: campaignCreatedSchema,
  });
}

export function updateCampaignDraft(campaignId: number, payload: SaveCampaignPayload): Promise<void> {
  return basicFetch<void>(`/api/campaigns/${campaignId}`, {
    method: 'PUT',
    json: payload,
  });
}

export function submitCampaignDraft(campaignId: number): Promise<void> {
  return basicFetch<void>(`/api/campaigns/${campaignId}/submit`, {
    method: 'POST',
  });
}

export function getCampaignItems(campaignId: number): Promise<DraftItemApiResponse[]> {
  return basicFetch<DraftItemApiResponse[]>(`/api/campaigns/${campaignId}/items`, {
    schema: itemListSchema,
  });
}

export function addCampaignItem(campaignId: number, form: RewardItemFormValues): Promise<{ itemId: number }> {
  const payload =
    form.kind === 'PHYSICAL'
      ? {
          name: form.name,
          description: form.description || null,
          weight: form.weight,
          link: null,
          shipping: form.shipping,
        }
      : {
          name: form.name,
          description: form.description || null,
          weight: null,
          link: form.link,
          shipping: [],
        };

  return basicFetch<{ itemId: number }>(`/api/campaigns/${campaignId}/items`, {
    method: 'POST',
    json: payload,
    schema: itemCreatedSchema,
  });
}

export function deleteCampaignItem(campaignId: number, itemId: number): Promise<void> {
  return basicFetch<void>(`/api/campaigns/${campaignId}/items/${itemId}`, {
    method: 'DELETE',
  });
}

export function addCampaignTier(campaignId: number, form: RewardTierFormValues): Promise<{ tierNo: number }> {
  return basicFetch<{ tierNo: number }>(`/api/campaigns/${campaignId}/tiers`, {
    method: 'POST',
    json: {
      title: form.title,
      description: form.description || null,
      minAmount: form.minAmount,
      quantityLimit: form.quantityLimit,
      items: form.items,
    },
    schema: tierCreatedSchema,
  });
}

export function deleteCampaignTier(campaignId: number, tierNo: number): Promise<void> {
  return basicFetch<void>(`/api/campaigns/${campaignId}/tiers/${tierNo}`, {
    method: 'DELETE',
  });
}

export function addStretchGoal(campaignId: number, form: StretchGoalFormValues): Promise<{ goalNo: number }> {
  return basicFetch<{ goalNo: number }>(`/api/campaigns/${campaignId}/goals`, {
    method: 'POST',
    json: form,
    schema: goalCreatedSchema,
  });
}

export function deleteStretchGoal(campaignId: number, goalNo: number): Promise<void> {
  return basicFetch<void>(`/api/campaigns/${campaignId}/goals/${goalNo}`, {
    method: 'DELETE',
  });
}

export function getPendingInvitations(campaignId: number): Promise<PendingInvitationApiResponse[]> {
  return basicFetch<PendingInvitationApiResponse[]>(`/api/campaigns/${campaignId}/invitations`, {
    schema: pendingInvitationListSchema,
  });
}

export function searchInviteeCandidates(campaignId: number, query: string): Promise<InvitationCandidate[]> {
  return basicFetch<InvitationCandidate[]>(
    `/api/campaigns/${campaignId}/invitations/search?q=${encodeURIComponent(query)}`,
    {
      schema: invitationCandidateListSchema,
    },
  );
}

export function inviteTeamMember(
  campaignId: number,
  memberId: number,
  role: TeamRoleValue,
): Promise<InvitationApiResponse> {
  return basicFetch<InvitationApiResponse>(
    `/api/campaigns/${campaignId}/invitations/${memberId}?role=${encodeURIComponent(role)}`,
    {
      method: 'POST',
      schema: invitationResponseSchema,
    },
  );
}
