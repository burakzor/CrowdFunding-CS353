'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import {
  addCampaignItem,
  addCampaignTier,
  addStretchGoal,
  createCampaignDraft,
  deleteCampaignItem,
  deleteCampaignTier,
  deleteStretchGoal,
  getCampaignItems,
  submitCampaignDraft,
  updateCampaignDraft,
  type SaveCampaignPayload,
} from '../api';
import type { RewardItemFormValues, RewardTierFormValues, StretchGoalFormValues } from '../schemas';

export function useCampaignItems(campaignId: number | null) {
  return useQuery({
    queryKey: queryKeys.campaigns.items(campaignId ?? 0),
    queryFn: () => getCampaignItems(campaignId!),
    enabled: campaignId !== null && campaignId > 0,
  });
}

export function useCreateCampaignDraft() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveCampaignPayload) => createCampaignDraft(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.me.campaigns });
      queryClient.invalidateQueries({ queryKey: queryKeys.me.all });
    },
  });
}

export function useUpdateCampaignDraft(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveCampaignPayload) => updateCampaignDraft(campaignId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.detail(campaignId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.me.campaigns });
    },
  });
}

export function useSubmitCampaignDraft(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => submitCampaignDraft(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.detail(campaignId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.me.campaigns });
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.reviewQueue });
    },
  });
}

export function useAddCampaignItem(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (form: RewardItemFormValues) => addCampaignItem(campaignId, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.items(campaignId) });
    },
  });
}

export function useDeleteCampaignItem(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: number) => deleteCampaignItem(campaignId, itemId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.items(campaignId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.tiers(campaignId) });
    },
  });
}

export function useAddCampaignTier(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (form: RewardTierFormValues) => addCampaignTier(campaignId, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.tiers(campaignId) });
    },
  });
}

export function useDeleteCampaignTier(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tierNo: number) => deleteCampaignTier(campaignId, tierNo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.tiers(campaignId) });
    },
  });
}

export function useAddStretchGoal(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (form: StretchGoalFormValues) => addStretchGoal(campaignId, form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.goals(campaignId) });
    },
  });
}

export function useDeleteStretchGoal(campaignId: number) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (goalNo: number) => deleteStretchGoal(campaignId, goalNo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.campaigns.goals(campaignId) });
    },
  });
}
