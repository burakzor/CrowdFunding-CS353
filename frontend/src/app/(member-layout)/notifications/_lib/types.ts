/** Icon tile shown next to a notification. */
export type NotificationKind = 'launch' | 'reminder' | 'goal' | 'wallet' | 'team' | 'alert';

/** How a notification type is presented: icon, label and where its call to action goes. */
export interface NotificationPresentation {
  kind: NotificationKind;
  label: string;
  cta: string;
  href: (campaignId: number) => string;
}
