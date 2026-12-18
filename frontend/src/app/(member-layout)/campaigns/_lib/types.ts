import type { AvatarTone } from '@/components/ui/Avatar';
import type { CampaignSummary } from '@/lib/sample-data/types';

export type RegionCode = 'tr' | 'eu' | 'na' | 'ap';

export interface Region {
  code: RegionCode;
  name: string;
}

export interface RewardItem {
  qty: number;
  name: string;
  kind: 'Physical' | 'Digital';
}

export interface RewardTier {
  id: string;
  name: string;
  minPledge: number;
  /** 0 = unlimited. */
  limit: number;
  remaining: number;
  backers: number;
  estimatedDelivery: string;
  digitalOnly: boolean;
  popular: boolean;
  items: RewardItem[];
  /** Shipping cost per region; a missing region means the tier doesn't ship there. */
  shipping: Partial<Record<RegionCode, number>>;
}

export interface StretchGoal {
  amount: number;
  text: string;
}

export interface TeamMember {
  name: string;
  role: 'Owner' | 'Manager' | 'Designer' | 'Engineer';
  initials: string;
  tone: AvatarTone;
}

export interface CampaignCreator {
  name: string;
  slug: string;
  initials: string;
  campaignCount: number;
}

export interface CampaignDetail {
  summary: CampaignSummary;
  tagline: string;
  subcategory: string;
  backers: number;
  endsAt: string;
  about: string[];
  highlights: string[];
  creator: CampaignCreator;
  tiers: RewardTier[];
  stretchGoals: StretchGoal[];
  team: TeamMember[];
  referralLink: string;
}
