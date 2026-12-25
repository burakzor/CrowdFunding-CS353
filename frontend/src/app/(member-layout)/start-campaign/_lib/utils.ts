import { formatCurrency } from '@/lib/format';

import type { DraftStretchGoal, SubmitCheck, TeamRole } from './types';

/** Campaigns may run between 1 and 59 calendar days so end-of-day UTC stays within the 24h..60×24h backend window. */
export const MIN_CAMPAIGN_DAYS = 1;
export const MAX_CAMPAIGN_DAYS = 59;

const DAY_MS = 86_400_000;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** Returns true when `value` is a real `YYYY-MM-DD` calendar date (rejects e.g. 2026-02-31). */
export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE_RE.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Whole days between two `yyyy-mm-dd` dates; `null` when either date is missing or invalid. */
export function campaignLengthDays(start: string, end: string) {
  if (!isValidIsoDate(start) || !isValidIsoDate(end)) return null;
  const ms = Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`);
  return Number.isFinite(ms) ? Math.round(ms / DAY_MS) : null;
}

export function isValidLength(days: number | null): days is number {
  return days !== null && days >= MIN_CAMPAIGN_DAYS && days <= MAX_CAMPAIGN_DAYS;
}

export function durationMessage(days: number | null) {
  if (days === null) return 'Campaign length: pick a deadline date.';
  const unit = Math.abs(days) === 1 ? 'day' : 'days';
  return isValidLength(days)
    ? `Campaign length: ${days} ${unit} — within the ${MIN_CAMPAIGN_DAYS}–${MAX_CAMPAIGN_DAYS} day limit.`
    : `Campaign length: ${days} ${unit} — must be between ${MIN_CAMPAIGN_DAYS} and ${MAX_CAMPAIGN_DAYS} days.`;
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
        ? `Runs ${days} ${days === 1 ? 'day' : 'days'} (${MIN_CAMPAIGN_DAYS}–${MAX_CAMPAIGN_DAYS} days allowed)`
        : `Deadline must be ${MIN_CAMPAIGN_DAYS}–${MAX_CAMPAIGN_DAYS} days from today`,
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
