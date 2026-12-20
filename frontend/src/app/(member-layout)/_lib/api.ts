import { z } from 'zod';

import { basicFetch } from '@/lib/http/basic-fetch';
import { isNotFound } from '@/lib/http/error-message';

import { creatorProfileSchema, pledgeSchema, reminderSchema, unreadCountSchema, walletSchema } from './schemas';

export function fetchWallet() {
  return basicFetch('/api/wallet', { schema: walletSchema });
}

export function fetchUnreadCount() {
  return basicFetch('/api/notifications/unread-count', { schema: unreadCountSchema });
}

export function fetchCreatorProfile(creatorId: number) {
  return basicFetch(`/api/creators/${creatorId}`, { schema: creatorProfileSchema });
}

export function followCreator(creatorId: number) {
  return basicFetch(`/api/creators/${creatorId}/follow`, { method: 'PUT' });
}

export function unfollowCreator(creatorId: number) {
  return basicFetch(`/api/creators/${creatorId}/follow`, { method: 'DELETE' });
}

export function fetchReminders() {
  return basicFetch('/api/reminders', { schema: z.array(reminderSchema) });
}

/** The reminder on one campaign, or `null` when the member has none (204 No Content). */
export async function fetchCampaignReminder(campaignId: number) {
  try {
    const reminder = await basicFetch(`/api/reminders/${campaignId}`, { schema: reminderSchema });
    return reminder ?? null;
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

export function setReminder(campaignId: number, hoursBefore: number) {
  return basicFetch(`/api/reminders/${campaignId}`, {
    method: 'PUT',
    json: { hoursBefore },
    schema: reminderSchema,
  });
}

export function deleteReminder(campaignId: number) {
  return basicFetch(`/api/reminders/${campaignId}`, { method: 'DELETE' });
}

/** Every pledge of the signed-in member, newest first. */
export function fetchMyPledges() {
  return basicFetch('/api/pledges', { schema: z.array(pledgeSchema) });
}
