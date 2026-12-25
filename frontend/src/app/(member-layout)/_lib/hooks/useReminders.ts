'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { deleteReminder, fetchCampaignReminder, fetchReminders, setReminder } from '../api';

/** Every deadline reminder of the signed-in member. */
export function useReminders() {
  return useQuery({ queryKey: queryKeys.reminders.all, queryFn: fetchReminders });
}

/** The member's reminder on one campaign (`null` when none is set). Pass `enabled` only for members. */
export function useCampaignReminder(campaignId: number, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: queryKeys.reminders.byCampaign(campaignId),
    queryFn: () => fetchCampaignReminder(campaignId),
  });
}

interface SetReminderInput {
  campaignId: number;
  hoursBefore: number;
}

/** Creates or changes a reminder (PUT is an upsert on the backend). */
export function useSetReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ campaignId, hoursBefore }: SetReminderInput) => setReminder(campaignId, hoursBefore),
    onSuccess: (reminder) => {
      queryClient.setQueryData(queryKeys.reminders.byCampaign(reminder.campaignId), reminder);
      void queryClient.invalidateQueries({ queryKey: queryKeys.reminders.all, exact: true });
    },
  });
}

export function useDeleteReminder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (campaignId: number) => deleteReminder(campaignId),
    onSuccess: (_data, campaignId) => {
      queryClient.setQueryData(queryKeys.reminders.byCampaign(campaignId), null);
      void queryClient.invalidateQueries({ queryKey: queryKeys.reminders.all, exact: true });
    },
  });
}
