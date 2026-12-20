'use client';

import Link from 'next/link';

import { useDeleteReminder } from '@/app/(member-layout)/_lib/hooks/useReminders';
import type { Reminder } from '@/app/(member-layout)/_lib/schemas';
import Badge from '@/components/ui/Badge';
import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { formatDateTime, formatShortDate } from '@/lib/format';
import { errorMessage } from '@/lib/http/error-message';

import { reminderFireTime } from '../_lib/utils';

interface ReminderItemProps {
  reminder: Reminder;
}

/** A scheduled or already-sent deadline reminder, with a remove button while it is still scheduled. */
export default function ReminderItem({ reminder }: ReminderItemProps) {
  const remove = useDeleteReminder();
  const sent = reminder.isSent;
  const fireAt = reminder.deadline ? reminderFireTime(reminder.deadline, reminder.hoursBefore) : null;

  let when = 'The campaign has no deadline yet';
  if (reminder.deadline && fireAt) {
    const ends = `campaign ends ${formatShortDate(reminder.deadline)}`;
    when = sent ? `Sent · ${ends}` : `Fires ${formatDateTime(fireAt)} · ${ends}`;
  }

  return (
    <li className={cn('flex flex-col gap-2 rounded-xl border border-line p-3.5', sent ? 'bg-mist' : 'bg-surface')}>
      <div className="flex justify-between gap-2.5">
        <Link
          href={routes.campaign(reminder.campaignId)}
          className="text-ui font-semibold text-ink no-underline hover:text-primary"
        >
          {reminder.campaignTitle}
        </Link>
        <Badge tone={sent ? 'neutral' : 'success'} shape="tag">
          {sent ? 'Sent' : 'Scheduled'}
        </Badge>
      </div>
      <span className="text-meta text-slate">{when}</span>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-body">Remind me</span>
          <span className="rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 font-semibold">
            {reminder.hoursBefore === 1 ? '1 hour' : `${reminder.hoursBefore} hours`}
          </span>
          <span className="text-body">before</span>
        </div>
        {sent ? null : (
          <button
            type="button"
            disabled={remove.isPending}
            onClick={() => remove.mutate(reminder.campaignId)}
            aria-label={`Remove the reminder for ${reminder.campaignTitle}`}
            className="min-h-8 cursor-pointer border-0 bg-transparent p-0 text-meta font-semibold text-slate hover:text-danger disabled:cursor-default disabled:opacity-60"
          >
            Remove
          </button>
        )}
      </div>
      {remove.isError ? (
        <span role="alert" className="text-meta text-danger">
          {errorMessage(remove.error)}
        </span>
      ) : null}
    </li>
  );
}
