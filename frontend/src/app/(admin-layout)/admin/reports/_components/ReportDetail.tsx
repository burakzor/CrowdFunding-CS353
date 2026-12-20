import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';
import { cn } from '@/lib/cn';
import { formatDate, formatDateTime } from '@/lib/format';
import { errorMessage } from '@/lib/http/error-message';

import { REPORT_STATUS } from '../_lib/constants';
import { type DeliveryReport, RESOLUTION_NOTE_MAX } from '../_lib/schemas';
import { isOpenReport, reportNumber } from '../_lib/utils';

interface ReportDetailProps {
  report: DeliveryReport;
  note: string;
  /** A status change is being saved. */
  busy: boolean;
  error: unknown;
  onNoteChange: (value: string) => void;
  onStartReview: () => void;
  onResolve: () => void;
  onReject: () => void;
}

const SHIPMENT_LABEL: Record<string, string> = {
  PREPARING: 'Preparing',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  LOST: 'Lost',
  RETURNED: 'Returned',
};

/** The selected report: backer's text, shipment facts, and the resolve / reject actions. */
export default function ReportDetail({
  report,
  note,
  busy,
  error,
  onNoteChange,
  onStartReview,
  onResolve,
  onReject,
}: ReportDetailProps) {
  const status = REPORT_STATUS[report.status];
  const tracking = [report.carrier, report.trackingNo].filter(Boolean).join(' · ');
  const facts = [
    { label: 'Backer', value: report.backerName },
    { label: 'Creator', value: report.creatorName },
    { label: 'Carrier · tracking', value: tracking || '—' },
    {
      label: 'Shipment status',
      value: report.shipmentStatus ? (SHIPMENT_LABEL[report.shipmentStatus] ?? report.shipmentStatus) : 'No shipment yet',
    },
    { label: 'Estimated delivery', value: report.estimatedDelivery ? formatDate(report.estimatedDelivery) : '—' },
  ];
  const deliveredAt = report.deliveredAt ? formatDateTime(report.deliveredAt) : 'Not delivered';
  // The backend keeps the previous note when an empty one is sent, so a final decision needs a note.
  const noteMissing = note.trim() === '';

  return (
    <Card as="section" className="flex min-w-0 grow basis-100 flex-col gap-3.5">
      <div className="flex justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">{`Report ${reportNumber(report)}`}</h2>
        <Badge tone={status.tone} className="self-start">
          {status.label}
        </Badge>
      </div>
      <span className="text-meta text-slate">{`${report.campaignTitle} · reported ${formatDate(report.reportDate)}`}</span>
      <p className="m-0 rounded-field bg-mist px-3.5 py-3 text-sm leading-normal">{`“${report.description}”`}</p>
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
            {report.late ? `${deliveredAt} · late` : deliveredAt}
          </dd>
        </div>
      </dl>
      {isOpenReport(report) ? (
        <div key="open" className="flex flex-col gap-3.5">
          <Label htmlFor="report-note">Resolution note</Label>
          <Textarea
            id="report-note"
            rows={3}
            maxLength={RESOLUTION_NOTE_MAX}
            value={note}
            placeholder="e.g. Creator re-shipped the parcel with a new tracking number."
            onChange={(event) => onNoteChange(event.target.value)}
          />
          <div className="flex flex-wrap gap-2.5">
            {report.status === 'OPEN' ? (
              <Button variant="secondary" disabled={busy} onClick={onStartReview}>
                Start review
              </Button>
            ) : null}
            <Button disabled={busy || noteMissing} onClick={onResolve}>
              Resolve
            </Button>
            <Button variant="danger" disabled={busy || noteMissing} onClick={onReject}>
              Reject
            </Button>
          </div>
          {error ? (
            <span role="alert" className="text-meta text-danger">
              {errorMessage(error)}
            </span>
          ) : null}
          <span className="text-meta text-slate">
            Resolve and Reject need a note: the backer sees it and gets a notification. The note is optional for Start
            review. A resolved report lowers the creator’s reliability score.
          </span>
        </div>
      ) : (
        <div key="closed" className="flex flex-col gap-1 rounded-field bg-primary-tint px-3.5 py-3 text-sm text-primary">
          <strong>{report.handledDate ? `Handled · ${formatDateTime(report.handledDate)}` : 'Handled'}</strong>
          <span>{report.resolutionNote ?? 'No note was added.'}</span>
        </div>
      )}
    </Card>
  );
}
