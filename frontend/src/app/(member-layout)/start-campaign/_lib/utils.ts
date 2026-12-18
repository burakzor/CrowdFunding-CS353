import { formatCurrency } from '@/lib/format';

import type { DraftStretchGoal, SubmitCheck, TeamRole } from './types';

/** Campaigns may run at most this many days (deadline − start). */
export const MAX_CAMPAIGN_DAYS = 60;

const DAY_MS = 86_400_000;

/** Whole days between two `yyyy-mm-dd` dates; `null` when either date is missing or invalid. */
export function campaignLengthDays(start: string, end: string) {
  const ms = Date.parse(end) - Date.parse(start);
  return Number.isFinite(ms) ? Math.round(ms / DAY_MS) : null;
}

export function isValidLength(days: number | null): days is number {
  return days !== null && days > 0 && days <= MAX_CAMPAIGN_DAYS;
}

export function durationMessage(days: number | null) {
  if (days === null) return 'Campaign length: pick a start date and a deadline.';
  return isValidLength(days)
    ? `Campaign length: ${days} days — within the ${MAX_CAMPAIGN_DAYS}-day limit.`
    : `Campaign length: ${days} days — must be between 1 and ${MAX_CAMPAIGN_DAYS} days.`;
}

/** The "Ready to submit?" checklist. Tier checks are static until tiers become editable. */
export function buildSubmitChecks(goal: number, days: number | null, stretchGoals: DraftStretchGoal[]): SubmitCheck[] {
  const lengthOk = isValidLength(days);
  return [
    { id: 'goal', ok: goal > 0, text: 'Funding goal is above $0' },
    {
      id: 'length',
      ok: lengthOk,
      text: lengthOk
        ? `Runs ${days} days (${MAX_CAMPAIGN_DAYS} days at most)`
        : `Deadline must be 1–${MAX_CAMPAIGN_DAYS} days after the start`,
    },
    { id: 'tiers', ok: true, text: '3 reward tiers, each with at least one item' },
    { id: 'shipping', ok: true, text: 'Every physical item has a shipping cost' },
    {
      id: 'stretch',
      ok: !stretchGoals.some((stretch) => stretch.target <= goal),
      text: 'Stretch goals are above the funding goal',
    },
  ];
}

export function sortByTarget(goals: DraftStretchGoal[]) {
  return [...goals].sort((a, b) => a.target - b.target);
}

/** `MARKETER` → `Marketer` */
export function roleLabel(role: TeamRole) {
  return role.charAt(0) + role.slice(1).toLowerCase();
}

/** `[6, 11, 18]` → `$6 · $11 · $18`; digital items show an em dash. */
export function formatShipping(shipping: [number, number, number] | null) {
  return shipping ? shipping.map(formatCurrency).join(' · ') : '—';
}
