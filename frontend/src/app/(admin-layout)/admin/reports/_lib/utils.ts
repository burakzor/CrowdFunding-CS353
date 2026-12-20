import { RELIABILITY_FAIR, RELIABILITY_GOOD } from './constants';
import type { DeliveryReport } from './schemas';
import type { ReportFilter } from './types';

export function matchesFilter(report: DeliveryReport, filter: ReportFilter) {
  return filter === 'all' || report.status === filter;
}

export function isOpenReport(report: DeliveryReport) {
  return report.status === 'OPEN' || report.status === 'IN_REVIEW';
}

/** Display number, e.g. `#DR-118`. */
export function reportNumber(report: DeliveryReport) {
  return `#DR-${report.reportId}`;
}

export function reliabilityTone(score: number | null) {
  if (score === null) return 'none';
  if (score >= RELIABILITY_GOOD) return 'good';
  if (score >= RELIABILITY_FAIR) return 'fair';
  return 'poor';
}

/** `1.5%`, or `—` when there is no delivery data yet. */
export function formatRate(percent: number | null) {
  return percent === null ? '—' : `${percent.toFixed(1)}%`;
}
