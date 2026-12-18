import type { BadgeTone } from '@/components/ui/Badge';

import type { ReviewDecision } from './types';

type ReviewState = ReviewDecision | 'PENDING';

export const REVIEW_STATE: Record<ReviewState, { label: string; tone: BadgeTone }> = {
  PENDING: { label: 'Pending', tone: 'amber' },
  APPROVED: { label: 'Approved', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
};

export const MISSING_REASON_ERROR = 'Write a reason before rejecting.';
