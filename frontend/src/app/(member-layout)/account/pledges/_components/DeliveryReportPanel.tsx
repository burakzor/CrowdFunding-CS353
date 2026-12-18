'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';

import type { DeliveryReport } from '../_lib/types';

interface DeliveryReportPanelProps {
  report: DeliveryReport | undefined;
  onSend: (text: string) => void;
}

/** "Problem with your reward?": the filed delivery report, or a form to file one (one per pledge). */
export default function DeliveryReportPanel({ report, onSend }: DeliveryReportPanelProps) {
  const [draft, setDraft] = useState('');

  return (
    <Card as="section" padding="none" className="flex flex-col gap-3 px-6 py-5.5">
      <h2 className="m-0 font-display text-lg font-bold">Problem with your reward?</h2>
      {report ? (
        <div key="report" className="flex flex-col gap-1.5 rounded-xl border border-amber-border bg-amber-tint px-4 py-3.5 text-amber-ink">
          <div className="flex justify-between gap-2">
            <strong className="text-sm">{`Delivery report · ${report.status}`}</strong>
            <span className="text-meta">{report.date}</span>
          </div>
          <span className="text-sm leading-normal">{report.text}</span>
          <span className="text-meta">
            An administrator handles the report. You’ll get a notification when it is resolved.
          </span>
        </div>
      ) : (
        <form
          key="form"
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const text = draft.trim();
            if (!text) return;
            onSend(text);
            setDraft('');
          }}
        >
          <Label htmlFor="delivery-report">Describe what went wrong</Label>
          <Textarea
            id="delivery-report"
            rows={3}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="e.g. Tracking says delivered, but the parcel never arrived."
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="secondary">
              Report a delivery problem
            </Button>
            <span className="text-meta text-slate">One report per pledge.</span>
          </div>
        </form>
      )}
    </Card>
  );
}
