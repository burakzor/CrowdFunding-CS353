import type { AvatarTone } from '@/components/ui/Avatar';
import type { Tone } from '@/lib/sample-data/types';

export type CreatorCampaignStatus = 'live' | 'ended';

export interface CreatorCampaign {
  id: number;
  title: string;
  blurb: string;
  status: CreatorCampaignStatus;
  /** Pill text on the image: `Live`, `Funded` or `Not funded`. */
  statusLabel: string;
  raised: number;
  goal: number;
  /** `9 days left` / `Ended Mar 3, 2026` */
  when: string;
  tone: Tone;
  /** URL of the campaign page the card opens. */
  href: string;
}

export interface CreatorTeamMember {
  userId: number;
  name: string;
  /** Distinct roles across the creator's campaigns, e.g. `Designer · Marketing`. */
  role: string;
  initials: string;
  tone: AvatarTone;
}
