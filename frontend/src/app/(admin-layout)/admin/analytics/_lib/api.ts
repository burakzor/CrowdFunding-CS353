import { z } from 'zod';

import { basicFetch } from '@/lib/http/basic-fetch';

import {
  type AnalyticsPeriod,
  categoryStatsSchema,
  platformOverviewSchema,
  topCreatorSchema,
  topReferrerSchema,
} from './schemas';

/** `?from=2026-01-01&to=2026-12-31&limit=10`, leaving out the empty parts. */
function periodQuery({ from, to }: AnalyticsPeriod, limit?: number) {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  if (limit !== undefined) params.set('limit', String(limit));
  const query = params.toString();
  return query ? `?${query}` : '';
}

export function fetchPlatformOverview() {
  return basicFetch('/api/admin/analytics/overview', { schema: platformOverviewSchema });
}

export function fetchCategoryStats(period: AnalyticsPeriod) {
  return basicFetch(`/api/admin/analytics/categories${periodQuery(period)}`, {
    schema: z.array(categoryStatsSchema),
  });
}

export function fetchTopCreators(period: AnalyticsPeriod, limit: number) {
  return basicFetch(`/api/admin/analytics/top-creators${periodQuery(period, limit)}`, {
    schema: z.array(topCreatorSchema),
  });
}

export function fetchTopReferrers(period: AnalyticsPeriod, limit: number) {
  return basicFetch(`/api/admin/analytics/top-referrers${periodQuery(period, limit)}`, {
    schema: z.array(topReferrerSchema),
  });
}
