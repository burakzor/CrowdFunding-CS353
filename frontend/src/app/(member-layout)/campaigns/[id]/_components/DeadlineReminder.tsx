'use client';

import Link from 'next/link';
import { useState } from 'react';

import {
  useCampaignReminder,
  useDeleteReminder,
  useSetReminder,
} from '@/app/(member-layout)/_lib/hooks/useReminders';
import { hoursText, hoursUntil, quickReminderHours } from '@/app/(member-layout)/_lib/utils';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { useCampaignDetail } from '@/hooks/useCampaignResources';
import { errorMessage } from '@/lib/http/error-message';

import ClockIcon from './ClockIcon';

interface DeadlineReminderProps {
  campaignId: number;
  endsAt: string;
}

const REMINDER_HOURS = [1, 6, 24, 48, 72];

/**
 * Pick how long before the deadline to be reminded (GET/PUT/DELETE /api/reminders/{campaignId}).
 * With a reminder set, the button removes it; choosing another time turns it into "Update".
 * Only times that haven't passed yet are offered. Hidden for administrators (members only) and once
 * the campaign is no longer LIVE: the backend rejects those reminders (422).
 */
export default function DeadlineReminder({ campaignId, endsAt }: DeadlineReminderProps) {
  const { data: me } = useMe();
  const isMember = me?.accountType === 'MEMBER';
  const { data: reminder } = useCampaignReminder(campaignId, { enabled: isMember });
  const save = useSetReminder();
  const remove = useDeleteReminder();
  const [picked, setPicked] = useState<number | null>(null);
  // Same cache entry as the campaign page, so this adds no request.
  const { data: campaign } = useCampaignDetail(campaignId);

  const saved = reminder && !reminder.isSent ? reminder.hoursBefore : null;
  const deadline = campaign?.deadline ?? null;
  const left = hoursUntil(deadline);
  const hours = picked ?? saved ?? quickReminderHours(deadline);
  // The current choice is always listed: it may be set elsewhere (e.g. 12 hours on /notifications).
  const options = [...new Set([...REMINDER_HOURS.filter((option) => option < left), ...(hours === null ? [] : [hours])])].sort(
    (a, b) => a - b,
  );
  const isSet = saved !== null && saved === hours;
  const busy = save.isPending || remove.isPending;
  const error = save.error ?? remove.error;

  function pickHours(next: number) {
    setPicked(next);
    // An error about the previous choice says nothing about this one.
    save.reset();
    remove.reset();
  }

  function handleClick() {
    if (hours === null) return;
    if (isSet) {
      remove.mutate(campaignId, { onSuccess: () => setPicked(null) });
    } else {
      save.mutate({ campaignId, hoursBefore: hours }, { onSuccess: () => setPicked(null) });
    }
  }

  if (campaign && campaign.status !== 'LIVE') return null;
  if (me?.accountType === 'ADMIN') return null;

  if (me === null || hours === null) {
    return (
      <div className="flex flex-col gap-1.5 rounded-xl bg-mist p-3.5">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <ClockIcon className="text-amber-text" />
          <span>Deadline reminder</span>
        </span>
        {me === null ? (
          <p key="signed-out" className="m-0 text-meta text-slate">
            <Link href={routes.loginWithReturn(routes.campaign(campaignId))} className="font-semibold no-underline">
              Log in
            </Link>
            <span>{` to be reminded before it ends · ${endsAt}`}</span>
          </p>
        ) : (
          <p key="too-late" className="m-0 text-meta text-slate">
            Less than an hour is left, so a reminder is no longer possible.
          </p>
        )}
      </div>
    );
  }

  let label = 'Remind me';
  if (isSet) label = 'Reminder set';
  else if (saved !== null) label = 'Update';

  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-mist p-3.5">
      <label htmlFor="deadline-reminder" className="flex items-center gap-2 text-sm font-semibold">
        <ClockIcon className="text-amber-text" />
        <span>Deadline reminder</span>
      </label>
      <div className="flex gap-2">
        <Select
          id="deadline-reminder"
          value={String(hours)}
          onChange={(event) => pickHours(Number(event.target.value))}
          className="flex-1 border-line-strong"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {`${hoursText(option)} before`}
            </option>
          ))}
        </Select>
        <Button
          variant={isSet ? 'tint' : 'secondary'}
          aria-pressed={isSet}
          aria-label={isSet ? 'Reminder set. Remove reminder' : undefined}
          disabled={busy || !me}
          onClick={handleClick}
        >
          {label}
        </Button>
      </div>
      {error ? (
        <span role="alert" className="text-meta text-danger">
          {errorMessage(error)}
        </span>
      ) : (
        <span className="text-meta text-slate">{reminder?.isSent ? `Reminder sent · ends ${endsAt}` : `Ends ${endsAt}`}</span>
      )}
    </div>
  );
}
