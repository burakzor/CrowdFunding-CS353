import type { AvatarTone } from '@/components/ui/Avatar';
import type { Tone } from '@/lib/sample-data/types';

export type CreatorCampaignStatus = 'live' | 'ended';

export interface CreatorCampaign {
  id: string;
  title: string;
  blurb: string;
  status: CreatorCampaignStatus;
  /** Pill text on the image, e.g. `Live` or `Funded`. */
  statusLabel: string;
  raised: number;
  goal: number;
  /** `9 days left` / `Ended Mar 2026` */
  when: string;
  tone: Tone;
  /** URL of the campaign page the card opens. */
  href: string;
}

export interface CreatorTeamMember {
  name: string;
  role: string;
  initials: string;
  tone: AvatarTone;
}

export interface CreatorProfile {
  slug: string;
  name: string;
  initials: string;
  tone: AvatarTone;
  bio: string;
  /** Total followers, including the signed-in member when they follow. */
  followers: number;
  viewerFollows: boolean;
  /** Campaign the breadcrumb leads back to. */
  featuredCampaign: { slug: string; title: string };
  campaigns: CreatorCampaign[];
  team: CreatorTeamMember[];
}
