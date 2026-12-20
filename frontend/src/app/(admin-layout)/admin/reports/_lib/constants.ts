import type { BadgeTone } from '@/components/ui/Badge';

import type { ReportStatus } from './schemas';
import type { ReportFilter } from './types';

export const REPORT_STATUS: Record<ReportStatus, { label: string; tone: BadgeTone }> = {
  OPEN: { label: 'Open', tone: 'amber' },
  IN_REVIEW: { label: 'In review', tone: 'info' },
  RESOLVED: { label: 'Resolved', tone: 'success' },
  REJECTED: { label: 'Rejected', tone: 'neutral' },
};

export const REPORT_FILTERS: { value: ReportFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'OPEN', label: 'Open' },
  { value: 'IN_REVIEW', label: 'In review' },
  { value: 'RESOLVED', label: 'Resolved' },
  { value: 'REJECTED', label: 'Rejected' },
];

/** Reliability scores at or above these thresholds are shown in green / amber; below, in red. */
export const RELIABILITY_GOOD = 95;
export const RELIABILITY_FAIR = 80;
