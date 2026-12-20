import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';
import { formatShortDate } from '@/lib/format';

import { REPORT_STATUS } from '../_lib/constants';
import type { DeliveryReport } from '../_lib/schemas';
import type { ReportFilter } from '../_lib/types';
import { matchesFilter, reportNumber } from '../_lib/utils';

interface ReportsTableProps {
  reports: DeliveryReport[];
  filter: ReportFilter;
  selectedId: number;
  onSelect: (id: number) => void;
}

export default function ReportsTable({ reports, filter, selectedId, onSelect }: ReportsTableProps) {
  const visible = reports.filter((r) => matchesFilter(r, filter));

  return (
    <Card as="section" padding="none" aria-label="Reports" className="min-w-0 grow-999 basis-155 overflow-x-auto">
      {visible.length === 0 ? (
        <p key="empty" className="m-0 px-5 py-4 text-sm text-slate">
          No reports with this status.
        </p>
      ) : null}
      <Table className="min-w-155">
        <thead>
          <tr>
            <TableHeaderCell>Report</TableHeaderCell>
            <TableHeaderCell>Backer</TableHeaderCell>
            <TableHeaderCell>Campaign</TableHeaderCell>
            <TableHeaderCell>Reported</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {visible.map((report) => {
            const selected = report.reportId === selectedId;
            const status = REPORT_STATUS[report.status];
            return (
              <tr key={report.reportId} className={selected ? 'bg-primary-wash' : 'bg-surface'}>
                <TableCell>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelect(report.reportId)}
                    className="min-h-8 cursor-pointer border-0 bg-transparent p-0 font-bold text-primary hover:text-primary-dark"
                  >
                    {reportNumber(report)}
                  </button>
                </TableCell>
                <TableCell className="font-semibold">{report.backerName}</TableCell>
                <TableCell className="text-body">{report.campaignTitle}</TableCell>
                <TableCell className="text-body">{formatShortDate(report.reportDate)}</TableCell>
                <TableCell>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </TableCell>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </Card>
  );
}
