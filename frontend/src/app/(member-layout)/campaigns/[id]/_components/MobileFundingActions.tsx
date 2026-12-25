'use client';

import { useEffect, useRef, useState } from 'react';

import {
  useCampaignReminder,
  useDeleteReminder,
  useSetReminder,
} from '@/app/(member-layout)/_lib/hooks/useReminders';
import { hoursText, quickReminderHours } from '@/app/(member-layout)/_lib/utils';
import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { useCampaignDetail } from '@/hooks/useCampaignResources';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/http/error-message';

import ClockIcon from './ClockIcon';

interface MobileFundingActionsProps {
  campaignId: number;
  /** Carries `?ref=` only for members who can refer; for everyone else it is the plain campaign link. */
  referralLink: string;
}

const COPIED_RESET_MS = 2500;

/**
 * Phone layout: one-tap deadline reminder (PUT/DELETE /api/reminders/{id}) and referral-link copy.
 * The reminder is for members on LIVE campaigns: 48 hours before the deadline, or less when time is
 * short (the desktop panel lets you choose). Signed out, it links to the log-in page.
 */
export default function MobileFundingActions({ campaignId, referralLink }: MobileFundingActionsProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { data: me } = useMe();
  const isMember = me?.accountType === 'MEMBER';
  const { data: reminder } = useCampaignReminder(campaignId, { enabled: isMember });
  const save = useSetReminder();
  const remove = useDeleteReminder();
  const { data: campaign } = useCampaignDetail(campaignId);

  const reminded = Boolean(reminder && !reminder.isSent);
  const reminderError = save.error ?? remove.error;
  const hours = quickReminderHours(campaign?.deadline ?? null);
  const isLive = campaign?.status === 'LIVE';
  // In the last hour a new reminder is no longer possible, but an existing one can still be removed.
  const canRemind = isLive && isMember && (reminded || hours !== null);
  const canLogIn = isLive && me === null && hours !== null;
  const isReferral = referralLink.includes('?ref=');

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  function toggleReminder() {
    save.reset();
    remove.reset();
    if (reminded) remove.mutate(campaignId);
    else if (hours !== null) save.mutate({ campaignId, hoursBefore: hours });
  }

  async function copyReferral() {
    if (resetTimer.current) clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopyState('copied');
      resetTimer.current = setTimeout(() => setCopyState('idle'), COPIED_RESET_MS);
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <div className={cn('grid gap-2', canRemind || canLogIn ? 'grid-cols-2' : 'grid-cols-1')}>
      {canRemind ? (
        <Button
          key="remind"
          variant={reminded ? 'tint' : 'secondary'}
          aria-pressed={reminded}
          aria-label={reminded || hours === null ? undefined : `Remind me ${hoursText(hours)} before the deadline`}
          disabled={save.isPending || remove.isPending}
          onClick={toggleReminder}
          className="text-meta"
        >
          <ClockIcon className="size-4 text-amber-text" />
          <span>{reminded ? 'Reminder set' : 'Remind me'}</span>
        </Button>
      ) : null}
      {canLogIn ? (
        <ButtonLink
          key="log-in"
          href={routes.loginWithReturn(routes.campaign(campaignId))}
          variant="secondary"
          aria-label="Remind me: log in first"
          className="text-meta"
        >
          <ClockIcon className="size-4 text-amber-text" />
          <span>Remind me</span>
        </ButtonLink>
      ) : null}
      <Button key="copy" variant="secondary" onClick={copyReferral} className="text-meta">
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
        <span>{copyState === 'copied' ? 'Link copied' : isReferral ? 'Referral link' : 'Copy link'}</span>
      </Button>
      {copyState === 'failed' ? (
        <span key="copy-failed" role="status" className="col-span-full text-meta wrap-anywhere text-amber-text">
          {`Couldn’t copy automatically. The link is ${referralLink}`}
        </span>
      ) : null}
      {reminderError ? (
        <span key="reminder-error" role="alert" className="col-span-full text-meta text-danger">
          {errorMessage(reminderError)}
        </span>
      ) : null}
    </div>
  );
}
