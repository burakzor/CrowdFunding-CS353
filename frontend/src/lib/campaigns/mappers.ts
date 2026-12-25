import type { AvatarTone } from '@/components/ui/Avatar';
import type { CampaignSummary, CategoryName, Tone } from '@/lib/sample-data/types';

import type { CampaignApiResponse } from './schemas';

const CARD_TONES: Tone[] = ['sage', 'blue', 'sand', 'rose', 'olive', 'lilac', 'peach', 'sky', 'moss', 'wheat'];
const AVATAR_TONES: AvatarTone[] = ['sage', 'blue', 'sand', 'lilac', 'sky', 'peach', 'olive'];

export function toneForId(id: number): Tone {
  return CARD_TONES[Math.abs(id) % CARD_TONES.length] ?? 'sage';
}

export function avatarToneForId(id: number): AvatarTone {
  return AVATAR_TONES[Math.abs(id) % AVATAR_TONES.length] ?? 'sage';
}

export function toCampaignSummary(item: CampaignApiResponse): CampaignSummary {
  return {
    id: item.campaignId,
    title: item.title,
    creator: item.creatorName,
    creatorId: item.creatorId,
    // Display real backend category string on cards.
    category: item.category as CategoryName,
    blurb: item.description,
    pledged: item.currentAmount,
    goal: item.fundingGoal,
    daysLeft: item.daysLeft ?? 0,
    ageDays: 0,
    tone: toneForId(item.campaignId),
  };
}

export function formatDeadlineDisplay(iso: string | null): string {
  if (!iso) return 'No deadline set';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
    timeZoneName: 'short',
  }).format(date);
}

export function formatShortDate(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
