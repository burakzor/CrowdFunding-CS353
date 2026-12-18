/**
 * Design sample data for the Notifications page. Replace with `basicFetch` fetchers in
 * `_lib/api.ts` once the backend exposes the notification and reminder endpoints.
 */
import { routes } from '@/constants/routes';

import type { DeadlineReminder, MemberNotification, ReminderCampaignOption } from './types';

export const SAMPLE_NOTIFICATIONS: MemberNotification[] = [
  {
    id: 'n1',
    kind: 'reminder',
    unread: true,
    time: '1 hour ago',
    title: 'Driftwood ends in 48 hours',
    body: 'You asked to be reminded 48 hours before the deadline. You’ve pledged $45.00.',
    cta: 'View campaign',
    href: routes.campaign('driftwood'),
  },
  {
    id: 'n2',
    kind: 'launch',
    unread: true,
    time: '2 hours ago',
    title: 'Atelier Nord launched “Halo — Pendant Light”',
    body: 'A new campaign from a creator you follow. Early bird tier: 150 available.',
    cta: 'View campaign',
    href: routes.campaign('lumen'),
  },
  {
    id: 'n3',
    kind: 'goal',
    unread: true,
    time: '3 hours ago',
    title: 'Paper Garden reached its goal',
    body: 'Your pledge was collected.',
    cta: 'Open wallet',
    href: routes.wallet,
  },
  {
    id: 'n4',
    kind: 'wallet',
    unread: false,
    time: 'Oct 28',
    title: 'Hollow Pines didn’t reach its goal',
    body: 'Your $60.00 pledge was released back to your wallet.',
    cta: 'Open wallet',
    href: routes.wallet,
  },
  {
    id: 'n5',
    kind: 'launch',
    unread: false,
    time: 'Oct 13',
    title: 'Northbeam Labs launched “Orbit Mini”',
    body: 'A new campaign from a creator you follow.',
    cta: 'View campaign',
    href: routes.campaign('orbit-mini'),
  },
];

export const SAMPLE_REMINDERS: DeadlineReminder[] = [
  {
    id: 'r1',
    campaign: 'Lumen — Modular Desk Lamp',
    when: 'Fires Nov 14, 23:59 · campaign ends Nov 16',
    hoursBefore: 48,
    status: 'Scheduled',
  },
  {
    id: 'r2',
    campaign: 'Orbit Mini — Pocket Weather Station',
    when: 'Fires Nov 11, 23:59 · campaign ends Nov 12',
    hoursBefore: 24,
    status: 'Scheduled',
  },
  {
    id: 'r3',
    campaign: 'Driftwood: A Tide-Bound Puzzle Game',
    when: 'Sent today, 11:00 · campaign ends Nov 9',
    hoursBefore: 48,
    status: 'Sent',
  },
];

export const REMINDER_CAMPAIGN_OPTIONS: ReminderCampaignOption[] = [
  { slug: 'field-notes-from-anatolia', label: 'Field Notes from Anatolia — ends Nov 23' },
  { slug: 'kettle-one', label: 'Kettle One — ends Nov 28' },
  { slug: 'the-quiet-hours', label: 'The Quiet Hours — ends Dec 4' },
];

export const REMINDER_HOUR_PRESETS = [24, 48, 72];
