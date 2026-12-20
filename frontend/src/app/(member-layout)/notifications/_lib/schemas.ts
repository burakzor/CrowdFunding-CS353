import { z } from 'zod';

import { pageResponseSchema } from '@/lib/http/parse-response';
import { dateTimeSchema } from '@/lib/http/schemas';

/** `NotificationType` on the backend. */
export const NOTIFICATION_TYPES = [
  'NEW_CAMPAIGN',
  'DEADLINE_REMINDER',
  'ADDED_TO_TEAM',
  'TAGGED_IN_COMMENT',
  'CAMPAIGN_APPROVED',
  'CAMPAIGN_REJECTED',
  'CAMPAIGN_FUNDED',
  'CAMPAIGN_FAILED',
  'CAMPAIGN_SUSPENDED',
  'REPORT_RESOLVED',
] as const;
export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

/** `NotificationResponse` from GET /api/notifications. Every notification belongs to a campaign. */
export const notificationSchema = z.object({
  notificationId: z.number(),
  /** Unknown future types fall back to a generic row instead of failing the whole page. */
  type: z.enum(NOTIFICATION_TYPES).or(z.string()),
  message: z.string(),
  createdAt: dateTimeSchema,
  isRead: z.boolean(),
  campaignId: z.number(),
  campaignTitle: z.string(),
});
export type MemberNotification = z.infer<typeof notificationSchema>;

export const notificationPageSchema = pageResponseSchema(notificationSchema);
export type NotificationPage = z.infer<typeof notificationPageSchema>;

/** `MarkAllReadResponse` from PATCH /api/notifications/read-all. */
export const markAllReadSchema = z.object({ marked: z.number() });
