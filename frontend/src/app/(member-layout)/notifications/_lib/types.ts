export type NotificationKind = 'launch' | 'reminder' | 'goal' | 'wallet';

export interface MemberNotification {
  id: string;
  kind: NotificationKind;
  unread: boolean;
  /** Already-formatted relative or absolute time ("1 hour ago", "Oct 28"). */
  time: string;
  title: string;
  body: string;
  cta: string;
  href: string;
}

export type ReminderStatus = 'Scheduled' | 'Sent';

export interface DeadlineReminder {
  id: string;
  campaign: string;
  when: string;
  hoursBefore: number;
  status: ReminderStatus;
}

export interface ReminderCampaignOption {
  campaignId: number;
  label: string;
}
