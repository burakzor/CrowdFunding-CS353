'use client';

import { useState } from 'react';

import {
  useCampaignReminder,
  useDeleteReminder,
  useSetReminder,
} from '@/app/(member-layout)/_lib/hooks/useReminders';
import Button from '@/components/ui/Button';
import { useCampaignDetail } from '@/hooks/useCampaignResources';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/http/error-message';

import ClockIcon from './ClockIcon';

interface MobileFundingActionsProps {
  campaignId: number;
  referralLink: string;
}

/** Hours before the deadline for the one-tap phone reminder (the desktop panel lets you choose). */
const QUICK_REMINDER_HOURS = 48;

/** Phone layout: one-tap deadline reminder (PUT/DELETE /api/reminders/{id}, live campaigns only) and referral-link copy. */
export default function MobileFundingActions({ campaignId, referralLink }: MobileFundingActionsProps) {
  const [copied, setCopied] = useState(false);
  const { data: reminder } = useCampaignReminder(campaignId);
  const save = useSetReminder();
  const remove = useDeleteReminder();
  const reminded = Boolean(reminder && !reminder.isSent);
  const reminderError = save.error ?? remove.error;
  // Reminders only exist for LIVE campaigns (the backend answers 422 otherwise).
  const { data: campaign } = useCampaignDetail(campaignId);
  const canRemind = !campaign || campaign.status === 'LIVE';

  function toggleReminder() {
    if (reminded) remove.mutate(campaignId);
    else save.mutate({ campaignId, hoursBefore: QUICK_REMINDER_HOURS });
  }

  async function copyReferral() {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
  }

  return (
    <div className={cn('grid gap-2', canRemind ? 'grid-cols-2' : 'grid-cols-1')}>
      {canRemind ? (
        <Button
          key="remind"
          variant={reminded ? 'tint' : 'secondary'}
          aria-pressed={reminded}
          disabled={save.isPending || remove.isPending}
          onClick={toggleReminder}
          className="text-meta"
        >
          <ClockIcon className="size-4 text-amber-text" />
          <span>{reminded ? 'Reminder set' : 'Remind me'}</span>
        </Button>
      ) : null}
      <Button variant="secondary" onClick={copyReferral} className="text-meta">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-primary"
        >
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
        <span>{copied ? 'Link copied' : 'Referral link'}</span>
      </Button>
      {reminderError ? (
        <span role="alert" className="col-span-2 text-meta text-danger">
          {errorMessage(reminderError)}
        </span>
      ) : null}
    </div>
  );
}
