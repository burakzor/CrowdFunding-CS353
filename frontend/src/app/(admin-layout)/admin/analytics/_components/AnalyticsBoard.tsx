'use client';

import Link from 'next/link';
import { useState } from 'react';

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

import type { CategoryStats, TopCreator, TopReferrer } from '../_lib/types';
import { formatNullableCurrency, formatNullablePercent } from '../_lib/utils';

interface AnalyticsBoardProps {
  categories: CategoryStats[];
  topCreators: TopCreator[];
  topReferrers: TopReferrer[];
}

/**
 * Period filter + category performance, top creators and top referrers tables.
 * Mirrors `GET /api/admin/analytics/{categories,top-creators,top-referrers}?from=&to=`.
 */
export default function AnalyticsBoard({ categories, topCreators, topReferrers }: AnalyticsBoardProps) {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const hasRange = fromDate !== '' || toDate !== '';
  const invalidRange = fromDate !== '' && toDate !== '' && fromDate > toDate;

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
              onChange={(event) => setFromDate(event.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="analytics-to">To date</Label>
            <Input id="analytics-to" type="date" value={toDate} onChange={(event) => setToDate(event.target.value)} />
          </div>
          {hasRange ? (
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setFromDate('');
                setToDate('');
              }}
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

      <Card as="section" className="flex flex-col gap-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2.5">
          <h2 className="m-0 font-display text-xl font-bold">Performance by category</h2>
          <span className="text-meta text-slate">Parent categories roll up their subcategories automatically.</span>
        </div>
        <div className="overflow-x-auto">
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
              {categories.map((row) => (
                <tr key={row.categoryId}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className={row.parentName ? 'pl-3 text-body' : 'font-semibold text-ink'}>
                        {row.categoryName}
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
            </tbody>
          </Table>
        </div>
      </Card>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Card as="section" className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2.5">
            <h2 className="m-0 font-display text-xl font-bold">Top creators</h2>
            <span className="text-meta text-slate">Ranked by gross funds collected</span>
          </div>
          <div className="overflow-x-auto">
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
                {topCreators.map((creator) => (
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
              </tbody>
            </Table>
          </div>
        </Card>

        <Card as="section" className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2.5">
            <h2 className="m-0 font-display text-xl font-bold">Top referrers</h2>
            <span className="text-meta text-slate">2% credit paid on funded pledges</span>
          </div>
          <div className="overflow-x-auto">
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
                {topReferrers.map((referrer) => (
                  <tr key={referrer.referrerId}>
                    <TableCell className="font-semibold">{`@${referrer.referrerName}`}</TableCell>
                    <TableCell>{formatNumber(referrer.referredPledges)}</TableCell>
                    <TableCell>
                      <span translate="no">{formatCurrency(referrer.referredAmount)}</span>
                    </TableCell>
                    <TableCell className="font-semibold text-primary">
                      <span translate="no">{formatCurrencyCents(referrer.earnedCredit)}</span>
                    </TableCell>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
