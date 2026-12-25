'use client';

import Link from 'next/link';
import { useState } from 'react';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';
import { routes } from '@/constants/routes';
import { formatCurrency, formatCurrencyCents, formatNumber } from '@/lib/format';

import { useCategoryStats, useTopCreators, useTopReferrers } from '../_lib/hooks/usePlatformAnalytics';
import type { AnalyticsPeriod, CategoryStats } from '../_lib/schemas';
import { formatNullableCurrency, formatNullablePercent } from '../_lib/utils';
import TableStatusRow from './TableStatusRow';

const ALL_TIME: AnalyticsPeriod = { from: '', to: '' };

/** Places each subcategory directly under its true parent while preserving success-rate order within each level. */
function orderCategoriesHierarchically(rows: CategoryStats[]): CategoryStats[] {
  const parents = rows.filter((row) => row.parentName === null);
  const childrenByParent = new Map<string, CategoryStats[]>();
  const parentNames = new Set(parents.map((parent) => parent.categoryName));
  const orphans: CategoryStats[] = [];

  for (const row of rows) {
    if (row.parentName === null) continue;
    if (parentNames.has(row.parentName)) {
      const bucket = childrenByParent.get(row.parentName) ?? [];
      bucket.push(row);
      childrenByParent.set(row.parentName, bucket);
    } else {
      orphans.push(row);
    }
  }

  const ordered: CategoryStats[] = [];
  for (const parent of parents) {
    ordered.push(parent);
    const children = childrenByParent.get(parent.categoryName);
    if (children) ordered.push(...children);
  }
  ordered.push(...orphans);
  return ordered;
}

/**
 * Period filter + category performance, top creators and top referrers tables.
 * Mirrors `GET /api/admin/analytics/{categories,top-creators,top-referrers}?from=&to=`.
 */
export default function AnalyticsBoard() {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  // The last valid period; while the range is inverted the result tables are hidden.
  const [period, setPeriod] = useState<AnalyticsPeriod>(ALL_TIME);
  const categories = useCategoryStats(period);
  const topCreators = useTopCreators(period);
  const topReferrers = useTopReferrers(period);

  const hasRange = fromDate !== '' || toDate !== '';
  const invalidRange = fromDate !== '' && toDate !== '' && fromDate > toDate;

  function changeRange(from: string, to: string) {
    setFromDate(from);
    setToDate(to);
    if (from === '' || to === '' || from <= to) setPeriod({ from, to });
  }

  return (
    <div className="flex flex-col gap-6">
      <Card as="section" aria-label="Reporting period" className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap items-end gap-3.5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="analytics-from">From date</Label>
            <Input
              id="analytics-from"
              type="date"
              value={fromDate}
              onChange={(event) => changeRange(event.target.value, toDate)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="analytics-to">To date</Label>
            <Input
              id="analytics-to"
              type="date"
              value={toDate}
              onChange={(event) => changeRange(fromDate, event.target.value)}
            />
          </div>
          {hasRange ? (
            <Button
              variant="secondary"
              size="md"
              onClick={() => changeRange('', '')}
            >
              Reset period
            </Button>
          ) : null}
        </div>
        {invalidRange ? (
          <p role="alert" className="m-0 text-sm font-medium text-danger">
            Start date must be on or before the end date.
          </p>
        ) : (
          <span className="text-meta text-slate">
            {hasRange ? `Showing period: ${fromDate || 'Beginning'} → ${toDate || 'Today'}` : 'Showing all-time data'}
          </span>
        )}
      </Card>

      {/* An inverted range shows only the error: the tables would still hold the previous period's results. */}
      {invalidRange ? null : (
        <div key="results" className="flex flex-col gap-6">
          <Card as="section" className="flex min-w-0 flex-col gap-3.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2.5">
              <h2 className="m-0 font-display text-xl font-bold">Performance by category</h2>
              <span className="text-meta text-slate">Parent categories roll up their subcategories automatically.</span>
            </div>
            {categories.isError ? (
              <QueryErrorMessage error={categories.error} subject="category stats" onRetry={() => void categories.refetch()} />
            ) : null}
            <div className="overflow-x-auto" aria-busy={categories.isFetching}>
              <Table className="min-w-160">
                <thead>
                  <tr>
                    <TableHeaderCell>Category</TableHeaderCell>
                    <TableHeaderCell>Ended campaigns</TableHeaderCell>
                    <TableHeaderCell>Funded</TableHeaderCell>
                    <TableHeaderCell>Success rate</TableHeaderCell>
                    <TableHeaderCell>Pledges</TableHeaderCell>
                    <TableHeaderCell>Average pledge</TableHeaderCell>
                  </tr>
                </thead>
                <tbody>
                  {orderCategoriesHierarchically(categories.data ?? []).map((row) => (
                    <tr key={row.categoryId}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className={row.parentName ? 'pl-4 text-body' : 'font-semibold text-ink'}>
                            {row.parentName ? `↳ ${row.categoryName}` : row.categoryName}
                          </span>
                          {row.parentName ? <Badge tone="neutral">{row.parentName}</Badge> : null}
                        </div>
                      </TableCell>
                      <TableCell>{formatNumber(row.endedCampaigns)}</TableCell>
                      <TableCell>{formatNumber(row.successfulCampaigns)}</TableCell>
                      <TableCell className="font-semibold text-primary">{formatNullablePercent(row.successRate)}</TableCell>
                      <TableCell>{formatNumber(row.pledgeCount)}</TableCell>
                      <TableCell>
                        <span translate="no">{formatNullableCurrency(row.averagePledge)}</span>
                      </TableCell>
                    </tr>
                  ))}
                  {!categories.isError && !categories.data?.length ? (
                    <TableStatusRow columns={6} loading={categories.isPending} emptyText="No category results in this period." />
                  ) : null}
                </tbody>
              </Table>
            </div>
          </Card>

          {/* min-w-0: grid items default to the width of their table, which would overflow on phones. */}
          <div className="grid items-start gap-6 xl:grid-cols-2">
            <Card as="section" className="flex min-w-0 flex-col gap-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2.5">
                <h2 className="m-0 font-display text-xl font-bold">Top creators</h2>
                <span className="text-meta text-slate">Ranked by gross funds collected</span>
              </div>
              {topCreators.isError ? (
                <QueryErrorMessage error={topCreators.error} subject="top creators" onRetry={() => void topCreators.refetch()} />
              ) : null}
              <div className="overflow-x-auto" aria-busy={topCreators.isFetching}>
                <Table className="min-w-120">
                  <thead>
                    <tr>
                      <TableHeaderCell>Creator</TableHeaderCell>
                      <TableHeaderCell>Funded</TableHeaderCell>
                      <TableHeaderCell>Backers</TableHeaderCell>
                      <TableHeaderCell>Gross raised</TableHeaderCell>
                    </tr>
                  </thead>
                  <tbody>
                    {(topCreators.data ?? []).map((creator) => (
                      <tr key={creator.creatorId}>
                        <TableCell className="font-semibold">
                          <Link
                            href={routes.creator(creator.creatorId)}
                            className="text-ink no-underline hover:text-primary"
                          >
                            {creator.creatorName}
                          </Link>
                        </TableCell>
                        <TableCell>{formatNumber(creator.fundedCampaigns)}</TableCell>
                        <TableCell>{formatNumber(creator.backerCount)}</TableCell>
                        <TableCell className="font-semibold text-primary">
                          <span translate="no">{formatCurrency(creator.raised)}</span>
                        </TableCell>
                      </tr>
                    ))}
                    {!topCreators.isError && !topCreators.data?.length ? (
                      <TableStatusRow columns={4} loading={topCreators.isPending} emptyText="No funded campaigns in this period." />
                    ) : null}
                  </tbody>
                </Table>
              </div>
            </Card>

            <Card as="section" className="flex min-w-0 flex-col gap-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2.5">
                <h2 className="m-0 font-display text-xl font-bold">Top referrers</h2>
                <span className="text-meta text-slate">2% credit paid on funded pledges</span>
              </div>
              {topReferrers.isError ? (
                <QueryErrorMessage error={topReferrers.error} subject="top referrers" onRetry={() => void topReferrers.refetch()} />
              ) : null}
              <div className="overflow-x-auto" aria-busy={topReferrers.isFetching}>
                <Table className="min-w-120">
                  <thead>
                    <tr>
                      <TableHeaderCell>Member</TableHeaderCell>
                      <TableHeaderCell>Pledges</TableHeaderCell>
                      <TableHeaderCell>Referred volume</TableHeaderCell>
                      <TableHeaderCell>Credit earned</TableHeaderCell>
                    </tr>
                  </thead>
                  <tbody>
                    {(topReferrers.data ?? []).map((referrer) => (
                      <tr key={referrer.referrerId}>
                        <TableCell className="font-semibold">{`@${referrer.referrerName}`}</TableCell>
                        <TableCell>{formatNumber(referrer.referredPledges)}</TableCell>
                        <TableCell>
                          <span translate="no">{formatCurrencyCents(referrer.referredAmount)}</span>
                        </TableCell>
                        <TableCell className="font-semibold text-primary">
                          <span translate="no">{formatCurrencyCents(referrer.earnedCredit)}</span>
                        </TableCell>
                      </tr>
                    ))}
                    {!topReferrers.isError && !topReferrers.data?.length ? (
                      <TableStatusRow columns={4} loading={topReferrers.isPending} emptyText="No referred pledges in this period." />
                    ) : null}
                  </tbody>
                </Table>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
