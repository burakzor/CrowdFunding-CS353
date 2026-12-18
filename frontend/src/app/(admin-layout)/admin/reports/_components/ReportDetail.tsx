import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';
import { cn } from '@/lib/cn';

import { SAMPLE_ADMIN } from '../../../_lib/admin-viewer';
import { REPORT_STATUS } from '../_lib/constants';
import type { DeliveryReport } from '../_lib/types';
import { isOpenReport } from '../_lib/utils';

interface ReportDetailProps {
  report: DeliveryReport;
  note: string;
  onNoteChange: (value: string) => void;
  onStartReview: () => void;
  onResolve: () => void;
  onReject: () => void;
}

/** The selected report: backer's text, shipment facts, and the resolve / reject actions. */
export default function ReportDetail({
  report,
  note,
  onNoteChange,
  onStartReview,
  onResolve,
  onReject,
}: ReportDetailProps) {
  const status = REPORT_STATUS[report.status];
  const facts = [
    { label: 'Backer', value: report.backer },
    { label: 'Creator', value: report.creator },
    { label: 'Carrier · tracking', value: report.tracking },
    { label: 'Shipment status', value: report.shipmentStatus },
    { label: 'Estimated delivery', value: report.estimated },
  ];

  return (
    <Card as="section" className="flex min-w-0 grow basis-100 flex-col gap-3.5">
      <div className="flex justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">{`Report ${report.number}`}</h2>
        <Badge tone={status.tone} className="self-start">
          {status.label}
        </Badge>
      </div>
      <p className="m-0 rounded-field bg-mist px-3.5 py-3 text-sm leading-normal">{`“${report.text}”`}</p>
      <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs text-slate">{fact.label}</dt>
            <dd className="m-0 mt-0.5 font-semibold">{fact.value}</dd>
          </div>
        ))}
        <div>
          <dt className="text-xs text-slate">Delivered at</dt>
          <dd className={cn('m-0 mt-0.5 font-semibold', report.late ? 'text-danger' : 'text-ink')}>
            {report.late ? `${report.deliveredAt} · late` : report.deliveredAt}
          </dd>
        </div>
      </dl>
      {isOpenReport(report) ? (
        <div key="open" className="flex flex-col gap-3.5">
          <Label htmlFor="report-note">Resolution note</Label>
          <Textarea
            id="report-note"
            rows={3}
            value={note}
            placeholder="e.g. Creator re-shipped the parcel with a new tracking number."
            onChange={(event) => onNoteChange(event.target.value)}
          />
          <div className="flex flex-wrap gap-2.5">
            {report.status === 'OPEN' ? (
              <Button variant="secondary" onClick={onStartReview}>
                Start review
              </Button>
            ) : null}
            <Button onClick={onResolve}>Resolve</Button>
            <Button variant="danger" onClick={onReject}>
              Reject
            </Button>
          </div>
          <span className="text-meta text-slate">The backer gets a notification when the report is resolved.</span>
        </div>
      ) : (
        <div
          key="closed"
          className="flex flex-col gap-1 rounded-field bg-primary-tint px-3.5 py-3 text-sm text-primary"
        >
          <strong>{`Handled by ${SAMPLE_ADMIN.name} · ${report.handledOn ?? ''}`}</strong>
          <span>{report.note ?? ''}</span>
        </div>
      )}
    </Card>
  );
}
