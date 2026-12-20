'use client';

import { useState } from 'react';

import {
  useCampaignReminder,
  useDeleteReminder,
  useSetReminder,
} from '@/app/(member-layout)/_lib/hooks/useReminders';
import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';
import { useCampaignDetail } from '@/hooks/useCampaignResources';
import { errorMessage } from '@/lib/http/error-message';

import ClockIcon from './ClockIcon';

interface DeadlineReminderProps {
  campaignId: number;
  endsAt: string;
}

const REMINDER_HOURS = [1, 6, 24, 48, 72];
const DEFAULT_HOURS = 48;

function hoursLabel(hours: number) {
  return hours === 1 ? '1 hour before' : `${hours} hours before`;
}

/**
 * Pick how long before the deadline to be reminded (GET/PUT/DELETE /api/reminders/{campaignId}).
 * With a reminder set, the button removes it; choosing another time turns it into "Update".
 * Hidden once the campaign is no longer LIVE: the backend rejects reminders for it (422).
 */
export default function DeadlineReminder({ campaignId, endsAt }: DeadlineReminderProps) {
  const { data: reminder } = useCampaignReminder(campaignId);
  const save = useSetReminder();
  const remove = useDeleteReminder();
  const [picked, setPicked] = useState<number | null>(null);
  // Same cache entry as the campaign page, so this adds no request.
  const { data: campaign } = useCampaignDetail(campaignId);

  const saved = reminder && !reminder.isSent ? reminder.hoursBefore : null;
  const hours = picked ?? saved ?? DEFAULT_HOURS;
  // A reminder set elsewhere (e.g. 12 hours on /notifications) still needs to be selectable.
  const options = REMINDER_HOURS.includes(hours) ? REMINDER_HOURS : [...REMINDER_HOURS, hours].sort((a, b) => a - b);
  const isSet = saved !== null && saved === hours;
  const busy = save.isPending || remove.isPending;
  const error = save.error ?? remove.error;

  function handleClick() {
    if (isSet) {
      remove.mutate(campaignId, { onSuccess: () => setPicked(null) });
    } else {
      save.mutate({ campaignId, hoursBefore: hours }, { onSuccess: () => setPicked(null) });
    }
  }

  if (campaign && campaign.status !== 'LIVE') return null;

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
          onChange={(event) => setPicked(Number(event.target.value))}
          className="flex-1 border-line-strong"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {hoursLabel(option)}
            </option>
          ))}
        </Select>
        <Button
          variant={isSet ? 'tint' : 'secondary'}
          aria-pressed={isSet}
          aria-label={isSet ? 'Reminder set. Remove reminder' : undefined}
          disabled={busy}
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
