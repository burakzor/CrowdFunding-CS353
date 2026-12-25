'use client';

import { useState } from 'react';

import type { Pledge } from '@/app/(member-layout)/_lib/schemas';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';
import { useCampaignTiers } from '@/hooks/useCampaignResources';
import { formatDate } from '@/lib/format';
import { errorMessage } from '@/lib/http/error-message';

import { REPORT_STATUS_LABEL } from '../_lib/constants';
import { useCreateDeliveryReport } from '../_lib/hooks/useMyPledgeExtras';
import { type MyDeliveryReport, type MyShipment, REPORT_MAX_LENGTH } from '../_lib/schemas';
import { canReportShipment, isDeliveryOverdue } from '../_lib/utils';

interface DeliveryReportPanelProps {
  /** A collected pledge. */
  pledge: Pledge;
  shipment: MyShipment | undefined;
  report: MyDeliveryReport | undefined;
}

/**
 * "Problem with your reward?": the filed delivery report, or a form to file one (one per pledge). The
 * creator may never create the shipment, so without one the reward tier says whether there is anything
 * to ship and when it was due.
 */
export default function DeliveryReportPanel({ pledge, shipment, report }: DeliveryReportPanelProps) {
  const [draft, setDraft] = useState('');
  const create = useCreateDeliveryReport();
  const { campaignId } = pledge;
  const tiers = useCampaignTiers(shipment || report ? null : campaignId, pledge.regionId);
  const tier = tiers.data?.find((t) => t.tierNo === pledge.tierNo);

  if (!report && shipment?.status === 'DELIVERED') return null;
  // Digital-only rewards have nothing to deliver.
  if (!report && !shipment && !tier?.items.some((item) => item.itemType === 'PHYSICAL')) return null;

  const estimatedDelivery = shipment ? shipment.estimatedDelivery : (tier?.estimatedDelivery ?? null);
  const canReport = shipment ? canReportShipment(shipment) : isDeliveryOverdue(estimatedDelivery);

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
  } else if (!canReport) {
    body = (
      <p key="not-due" className="m-0 text-sm text-slate">
        {estimatedDelivery
          ? `You can report a problem if the reward hasn’t arrived by ${formatDate(estimatedDelivery)}.`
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
