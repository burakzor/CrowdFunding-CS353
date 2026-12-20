'use client';

import { useReminders } from '@/app/(member-layout)/_lib/hooks/useReminders';
import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Card from '@/components/ui/Card';

import AddReminderForm from './AddReminderForm';
import ReminderItem from './ReminderItem';

/** Side panel: the member's deadline reminders (GET /api/reminders) and, when signed in, a form to add one. */
export default function DeadlineReminders() {
  const { data: reminders, isPending, isError, error, refetch } = useReminders();

  return (
    <Card
      as="section"
      aria-labelledby="reminders-h"
      aria-busy={isPending}
      className="flex min-w-0 grow basis-95 flex-col gap-3.5"
    >
      <h2 id="reminders-h" className="m-0 font-display text-xl font-bold">
        Deadline reminders
      </h2>
      {isError ? (
        <QueryErrorMessage key="error" error={error} subject="your reminders" onRetry={() => void refetch()} />
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 text-sm text-slate">
          Loading reminders…
        </p>
      ) : null}
      {reminders && reminders.length === 0 ? (
        <p key="empty" className="m-0 rounded-field bg-mist px-4 py-3 text-sm text-slate">
          No reminders yet. Add one below or from any live campaign’s page.
        </p>
      ) : null}
      {reminders && reminders.length > 0 ? (
        <ul key="list" className="m-0 flex list-none flex-col gap-2.5 p-0">
          {reminders.map((reminder) => (
            <ReminderItem key={reminder.campaignId} reminder={reminder} />
          ))}
        </ul>
      ) : null}
      {/* Only once the member's reminders load: signed out, the request fails with 401 and the form stays hidden. */}
      {reminders ? <AddReminderForm key="add" existing={reminders} /> : null}
    </Card>
  );
}
