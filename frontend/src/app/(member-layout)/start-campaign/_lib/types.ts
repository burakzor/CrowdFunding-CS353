import type { AvatarTone } from '@/components/ui/Avatar';
import type { CampaignStatus } from '@/lib/campaigns/schemas';

export type RewardItemType = 'Physical' | 'Digital';

export interface RewardItem {
  name: string;
  type: RewardItemType;
  quantity: number;
  /** Weight for physical items, download link for digital ones. */
  spec: string;
  /** Per-unit shipping cost to Türkiye, Europe and North America; `null` for digital items. */
  shipping: [number, number, number] | null;
}

export interface DraftRewardTier {
  number: number;
  title: string;
  minPledge: number;
  /** `null` = unlimited. */
  limit: number | null;
  note: string;
  items: RewardItem[];
}

export interface DraftStretchGoal {
  target: number;
  reward: string;
}

export type TeamRole = 'MANAGER' | 'DESIGNER' | 'ENGINEER' | 'MARKETER' | 'DEVELOPER' | 'OTHER';

export interface DraftTeamMember {
  name: string;
  /** Display label, e.g. "Owner" or "Designer · invited". */
  role: string;
  initials: string;
  tone: AvatarTone;
}

export interface SubmitCheck {
  id: string;
  ok: boolean;
  text: string;
}

export type DraftStatus = CampaignStatus;
