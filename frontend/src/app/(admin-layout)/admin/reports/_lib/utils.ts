import { RELIABILITY_FAIR, RELIABILITY_GOOD } from './constants';
import type { DeliveryReport, ReportFilter } from './types';

export function matchesFilter(report: DeliveryReport, filter: ReportFilter) {
  return filter === 'all' || report.status === filter;
}

export function isOpenReport(report: DeliveryReport) {
  return report.status === 'OPEN' || report.status === 'IN_REVIEW';
}

export function reliabilityTone(score: number) {
  if (score >= RELIABILITY_GOOD) return 'good';
  if (score >= RELIABILITY_FAIR) return 'fair';
  return 'poor';
}

/** `1.5%` */
export function formatRate(percent: number) {
  return `${percent.toFixed(1)}%`;
}
