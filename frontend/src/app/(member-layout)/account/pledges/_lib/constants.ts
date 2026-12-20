import type { PledgeStatus } from '@/app/(member-layout)/_lib/schemas';
import type { BadgeTone } from '@/components/ui/Badge';

import type { ReportStatus } from './schemas';
import type { PledgeFilter } from './types';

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

export const REPORT_STATUS_LABEL: Record<ReportStatus, string> = {
  OPEN: 'Open',
  IN_REVIEW: 'In review',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};
