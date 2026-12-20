import { routes } from '@/constants/routes';

import type { NotificationType } from './schemas';
import type { NotificationPresentation } from './types';

const campaignLink = (cta = 'View campaign') => ({ cta, href: (id: number) => routes.campaign(id) });

const PRESENTATION: Record<NotificationType, NotificationPresentation> = {
  NEW_CAMPAIGN: { kind: 'launch', label: 'New campaign', ...campaignLink() },
  DEADLINE_REMINDER: { kind: 'reminder', label: 'Deadline reminder', ...campaignLink() },
  ADDED_TO_TEAM: { kind: 'team', label: 'Team invitation', cta: 'Open invitations', href: () => routes.profile },
  TAGGED_IN_COMMENT: {
    kind: 'team',
    label: 'Mentioned in a comment',
    cta: 'View comments',
    href: (id) => routes.campaignComments(id),
  },
  CAMPAIGN_APPROVED: { kind: 'launch', label: 'Campaign approved', ...campaignLink() },
  CAMPAIGN_REJECTED: { kind: 'alert', label: 'Campaign rejected', cta: 'Open my campaigns', href: () => routes.myCampaigns },
  CAMPAIGN_FUNDED: { kind: 'goal', label: 'Campaign funded', ...campaignLink() },
  CAMPAIGN_FAILED: { kind: 'wallet', label: 'Not funded', cta: 'Open wallet', href: () => routes.wallet },
  CAMPAIGN_SUSPENDED: { kind: 'alert', label: 'Campaign suspended', ...campaignLink() },
  REPORT_RESOLVED: { kind: 'goal', label: 'Delivery report', cta: 'Open my pledges', href: () => routes.myPledges },
};

const FALLBACK: NotificationPresentation = { kind: 'launch', label: 'Notification', ...campaignLink() };

export function presentNotification(type: string): NotificationPresentation {
  return type in PRESENTATION ? PRESENTATION[type as NotificationType] : FALLBACK;
}

const HOUR_MS = 3_600_000;

/** When a reminder fires: `hoursBefore` hours before the campaign deadline (ISO string). */
export function reminderFireTime(deadline: string, hoursBefore: number) {
  return new Date(new Date(deadline).getTime() - hoursBefore * HOUR_MS).toISOString();
}
