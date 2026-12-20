import { basicFetch } from '@/lib/http/basic-fetch';

import { markAllReadSchema, notificationPageSchema } from './schemas';

export function fetchNotifications(page: number, size: number) {
  return basicFetch(`/api/notifications?page=${page}&size=${size}`, { schema: notificationPageSchema });
}

export function markNotificationRead(notificationId: number) {
  return basicFetch(`/api/notifications/${notificationId}/read`, { method: 'PATCH' });
}

export function markAllNotificationsRead() {
  return basicFetch('/api/notifications/read-all', { method: 'PATCH', schema: markAllReadSchema });
}

export function deleteNotification(notificationId: number) {
  return basicFetch(`/api/notifications/${notificationId}`, { method: 'DELETE' });
}
