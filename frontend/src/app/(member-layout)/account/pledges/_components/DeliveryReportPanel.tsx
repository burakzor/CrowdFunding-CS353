'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';
import { formatDate } from '@/lib/format';
import { errorMessage } from '@/lib/http/error-message';

import { REPORT_STATUS_LABEL } from '../_lib/constants';
import { useCreateDeliveryReport } from '../_lib/hooks/useMyPledgeExtras';
import { type MyDeliveryReport, type MyShipment, REPORT_MAX_LENGTH } from '../_lib/schemas';
import { canReportShipment } from '../_lib/utils';

interface DeliveryReportPanelProps {
  campaignId: number;
  shipment: MyShipment | undefined;
  report: MyDeliveryReport | undefined;
}

/** "Problem with your reward?": the filed delivery report, or a form to file one (one per pledge). */
export default function DeliveryReportPanel({ campaignId, shipment, report }: DeliveryReportPanelProps) {
  const [draft, setDraft] = useState('');
  const create = useCreateDeliveryReport();

  if (!report && shipment?.status === 'DELIVERED') return null;

  let body;
  if (report) {
    const closed = report.status === 'RESOLVED' || report.status === 'REJECTED';
    body = (
      <div key="report" className="flex flex-col gap-1.5 rounded-xl border border-amber-border bg-amber-tint px-4 py-3.5 text-amber-ink">
        <div className="flex justify-between gap-2">
          <strong className="text-sm">{`Delivery report · ${REPORT_STATUS_LABEL[report.status]}`}</strong>
          <span className="text-meta">{formatDate(report.reportDate)}</span>
        </div>
        <span className="text-sm leading-normal">{report.description}</span>
        {closed && report.resolutionNote ? (
          <span className="text-sm leading-normal">
            <strong>Administrator’s note: </strong>
            <span>{report.resolutionNote}</span>
          </span>
        ) : null}
        <span className="text-meta">
          {closed
            ? `Handled${report.handledDate ? ` on ${formatDate(report.handledDate)}` : ''}.`
            : 'An administrator handles the report. You’ll get a notification when it is resolved.'}
        </span>
      </div>
    );
  } else if (shipment && !canReportShipment(shipment)) {
    body = (
      <p key="not-due" className="m-0 text-sm text-slate">
        {shipment.estimatedDelivery
          ? `You can report a problem if the reward hasn’t arrived by ${formatDate(shipment.estimatedDelivery)}.`
          : 'You can report a problem once the estimated delivery date has passed.'}
      </p>
    );
  } else {
    body = (
      <form
        key="form"
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const description = draft.trim();
          if (!description) return;
          create.mutate({ campaignId, description }, { onSuccess: () => setDraft('') });
        }}
      >
        <Label htmlFor="delivery-report">Describe what went wrong</Label>
        <Textarea
          id="delivery-report"
          rows={3}
          maxLength={REPORT_MAX_LENGTH}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="e.g. Tracking says delivered, but the parcel never arrived."
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="secondary" disabled={create.isPending || draft.trim() === ''}>
            {create.isPending ? 'Sending…' : 'Report a delivery problem'}
          </Button>
          <span className="text-meta text-slate">One report per pledge.</span>
        </div>
        {create.isError ? (
          <span role="alert" className="text-meta text-danger">
            {errorMessage(create.error)}
          </span>
        ) : null}
      </form>
    );
  }

  return (
    <Card as="section" padding="none" className="flex flex-col gap-3 px-6 py-5.5">
      <h2 className="m-0 font-display text-lg font-bold">Problem with your reward?</h2>
      {body}
    </Card>
  );
}
