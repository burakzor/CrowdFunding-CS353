import type { BadgeTone } from '@/components/ui/Badge';

import type { PledgeFilter, PledgeStatus } from './types';

export const STATUS_TAG: Record<PledgeStatus, { label: string; tone: BadgeTone }> = {
  HELD: { label: 'Held', tone: 'amber' },
  CAPTURED: { label: 'Collected', tone: 'success' },
  REFUNDED: { label: 'Released', tone: 'neutral' },
};

export const FILTERS: { id: PledgeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'HELD', label: 'Held' },
  { id: 'CAPTURED', label: 'Collected' },
  { id: 'REFUNDED', label: 'Released' },
];

/** Pledge opened on first load (the one with an open survey in the design). */
export const DEFAULT_SELECTED_PLEDGE = 'garden';

export const SURVEY_DUE = 'Due Dec 22 · your answers can be edited until then.';
