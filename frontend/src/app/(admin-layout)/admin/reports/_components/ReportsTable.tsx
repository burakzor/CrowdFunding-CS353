import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';

import { REPORT_STATUS } from '../_lib/constants';
import type { DeliveryReport, ReportFilter } from '../_lib/types';
import { matchesFilter } from '../_lib/utils';

interface ReportsTableProps {
  reports: DeliveryReport[];
  filter: ReportFilter;
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function ReportsTable({ reports, filter, selectedId, onSelect }: ReportsTableProps) {
  const visible = reports.filter((r) => matchesFilter(r, filter));

  return (
    <Card as="section" padding="none" aria-label="Reports" className="min-w-0 grow-999 basis-155 overflow-x-auto">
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
            const selected = report.id === selectedId;
            const status = REPORT_STATUS[report.status];
            return (
              <tr key={report.id} className={selected ? 'bg-primary-wash' : 'bg-surface'}>
                <TableCell>
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelect(report.id)}
                    className="min-h-8 cursor-pointer border-0 bg-transparent p-0 font-bold text-primary hover:text-primary-dark"
                  >
                    {report.number}
                  </button>
                </TableCell>
                <TableCell className="font-semibold">{report.backer}</TableCell>
                <TableCell className="text-body">{report.campaign}</TableCell>
                <TableCell className="text-body">{report.reportedOn}</TableCell>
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
