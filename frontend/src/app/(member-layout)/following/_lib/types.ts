import type { Tone } from '@/lib/sample-data/types';

export interface FollowedCreator {
  slug: string;
  /** Creator profile to link to (`routes.creator`). */
  profileSlug: string;
  name: string;
  initials: string;
  tone: Tone;
  bio: string;
  followers: number;
  liveCampaigns: number;
  /** Already-formatted follow date ("Nov 2, 2026"). */
  followingSince: string;
}
