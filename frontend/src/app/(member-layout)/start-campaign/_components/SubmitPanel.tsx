'use client';

import Link from 'next/link';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import type { CampaignStatus } from '@/lib/campaigns/schemas';
import { cn } from '@/lib/cn';

import type { SubmitCheck } from '../_lib/types';

interface SubmitPanelProps {
  checks: SubmitCheck[];
  status: CampaignStatus;
  locked: boolean;
  submitted: boolean;
  isSaving: boolean;
  isSubmitting: boolean;
  statusMessage?: string | null;
  errorMessage?: string | null;
  onSaveDraft: () => void;
  onSubmit: () => void;
}

const READ_ONLY_COPY: Partial<Record<CampaignStatus, string>> = {
  PENDING_REVIEW: 'This campaign is pending administrator review and is currently read-only.',
  LIVE: 'This campaign is live and read-only. Goal, deadline, and reward tiers cannot be changed after launch.',
  SUCCESSFUL: 'This campaign has been successfully funded and is read-only.',
  FAILED: 'This campaign has ended and is read-only.',
  SUSPENDED: 'This campaign has been suspended and is read-only.',
};

/** Sticky "Ready to submit?" checklist with Save draft and Submit for review actions. */
export default function SubmitPanel({
  checks,
  status,
  locked,
  submitted,
  isSaving,
  isSubmitting,
  statusMessage,
  errorMessage,
  onSaveDraft,
  onSubmit,
}: SubmitPanelProps) {
  const ready = checks.every((check) => check.ok);
  const readOnlyMessage = READ_ONLY_COPY[status] ?? 'This campaign is read-only in its current status.';

  return (
    <aside className="sticky top-4 flex grow basis-80 flex-col gap-4">
      <Card as="section" padding="none" aria-labelledby="submit-h" className="flex flex-col gap-3.5 p-5.5">
        <h2 id="submit-h" className="m-0 font-display text-lg font-bold">
          {locked ? 'Campaign status' : 'Ready to submit?'}
        </h2>
        {locked ? (
          <p role="status" className="m-0 rounded-field bg-mist px-3 py-2.5 text-sm text-body">
            {readOnlyMessage}
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {checks.map((check) => (
              <li
                key={check.id}
                className={cn('flex items-start gap-2.5 text-sm leading-snug', check.ok ? 'text-ink' : 'text-danger')}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-5 flex-none items-center justify-center rounded-full text-xs font-bold text-surface',
                    check.ok ? 'bg-primary' : 'bg-danger',
                  )}
                >
                  {check.ok ? '✓' : '!'}
                </span>
                <span>{check.text}</span>
              </li>
            ))}
          </ul>
        )}
        {errorMessage ? (
          <p role="alert" className="m-0 rounded-field bg-danger-tint px-3 py-2 text-sm font-medium text-danger">
            {errorMessage}
          </p>
        ) : null}
        {statusMessage ? (
          <p role="status" className="m-0 rounded-field bg-primary-wash px-3 py-2 text-sm font-medium text-primary">
            {statusMessage}
          </p>
        ) : null}
        {!locked ? (
          <>
            <Button
              variant={submitted ? 'tint' : 'primary'}
              size="lg"
              disabled={!ready || isSaving || isSubmitting}
              onClick={() => {
                if (ready) onSubmit();
              }}
            >
              {isSubmitting ? 'Submitting…' : isSaving ? 'Saving changes…' : 'Submit for review'}
            </Button>
            <Button variant="secondary" disabled={isSaving || isSubmitting} onClick={onSaveDraft}>
              {isSaving ? 'Saving draft…' : 'Save draft'}
            </Button>
          </>
        ) : null}
        <Link href={routes.myCampaigns} className="text-center text-sm font-semibold no-underline">
          Go to my campaigns
        </Link>
      </Card>
    </aside>
  );
}
