import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';

import type { CreatorDeliveryRecord } from '../_lib/types';
import { formatRate, reliabilityTone } from '../_lib/utils';

interface DeliveryRecordTableProps {
  records: CreatorDeliveryRecord[];
}

const SCORE_TONE = {
  good: 'text-primary',
  fair: 'text-amber-text',
  poor: 'text-danger',
  none: 'text-slate',
} as const;

/** Per-creator shipment and report history behind the reliability score. */
export default function DeliveryRecordTable({ records }: DeliveryRecordTableProps) {
  return (
    <Card as="section" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">Creator delivery record</h2>
        <span className="text-meta text-slate">Each pledge counts once: one shipment and at most one report.</span>
      </div>
      <div className="overflow-x-auto">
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
              <tr key={record.creator}>
                <TableCell className="font-semibold">{record.creator}</TableCell>
                <TableCell>{String(record.shipments)}</TableCell>
                <TableCell>{String(record.deliveredLate)}</TableCell>
                <TableCell>{formatRate(record.lateRate)}</TableCell>
                <TableCell>{String(record.reports)}</TableCell>
                <TableCell>
                  {record.reliability === null ? (
                    <Badge key="no-score" tone="neutral">
                      No score yet
                    </Badge>
                  ) : (
                    <strong key="score" className={SCORE_TONE[reliabilityTone(record.reliability)]}>
                      {String(record.reliability)}
                    </strong>
                  )}
                </TableCell>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </Card>
  );
}
