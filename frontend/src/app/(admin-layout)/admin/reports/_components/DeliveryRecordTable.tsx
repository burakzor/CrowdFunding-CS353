'use client';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';

import { useCreatorRecords } from '../_lib/hooks/useDeliveryReports';
import { formatRate, hasReliabilityScore, reliabilityTone } from '../_lib/utils';

const SCORE_TONE = {
  good: 'text-primary',
  fair: 'text-amber-text',
  poor: 'text-danger',
  none: 'text-slate',
} as const;

/** Per-creator shipment and report history behind the reliability score (GET /api/admin/analytics/creators). */
export default function DeliveryRecordTable() {
  const { data: records, isPending, isError, error, refetch } = useCreatorRecords();

  return (
    <Card as="section" aria-busy={isPending} className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">Creator delivery record</h2>
        <span className="text-meta text-slate">Least reliable first. Each pledge counts once: one shipment and at most one report.</span>
      </div>
      {isError ? (
        <QueryErrorMessage key="error" error={error} subject="creator records" onRetry={() => void refetch()} />
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 text-sm text-slate">
          Loading creator records…
        </p>
      ) : null}
      {records && records.length === 0 ? (
        <p key="empty" className="m-0 text-sm text-slate">
          No creators yet.
        </p>
      ) : null}
      {records && records.length > 0 ? (
        <div key="table" className="overflow-x-auto">
          <Table className="min-w-160">
            <thead>
              <tr>
                <TableHeaderCell>Creator</TableHeaderCell>
                <TableHeaderCell>Shipments</TableHeaderCell>
                <TableHeaderCell>Delivered late</TableHeaderCell>
                <TableHeaderCell>Late-delivery rate</TableHeaderCell>
                <TableHeaderCell>Reports</TableHeaderCell>
                <TableHeaderCell>Reliability score</TableHeaderCell>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.creatorId}>
                  <TableCell className="font-semibold">{record.creatorName}</TableCell>
                  <TableCell>{String(record.deliveries)}</TableCell>
                  <TableCell>{String(record.lateDeliveries)}</TableCell>
                  <TableCell>{formatRate(record.lateRate)}</TableCell>
                  <TableCell>{String(record.confirmedReports)}</TableCell>
                  <TableCell>
                    {hasReliabilityScore(record) ? (
                      <strong key="score" className={SCORE_TONE[reliabilityTone(record.reliability)]}>
                        {String(record.reliability)}
                      </strong>
                    ) : (
                      <span key="no-score" className="text-slate">
                        <span aria-hidden="true">—</span>
                        <span className="sr-only">No score yet</span>
                      </span>
                    )}
                  </TableCell>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : null}
    </Card>
  );
}
