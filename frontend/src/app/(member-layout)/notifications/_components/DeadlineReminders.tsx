import Card from '@/components/ui/Card';

import { REMINDER_CAMPAIGN_OPTIONS, REMINDER_HOUR_PRESETS, SAMPLE_REMINDERS } from '../_lib/sample-data';

import AddReminderForm from './AddReminderForm';
import ReminderItem from './ReminderItem';

/** Side panel: the member's deadline reminders and a form to add one. */
export default function DeadlineReminders() {
  return (
    <Card as="section" aria-labelledby="reminders-h" className="flex min-w-0 grow basis-95 flex-col gap-3.5">
      <h2 id="reminders-h" className="m-0 font-display text-xl font-bold">
        Deadline reminders
      </h2>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
        {SAMPLE_REMINDERS.map((reminder) => (
          <ReminderItem key={reminder.id} reminder={reminder} />
        ))}
      </ul>
      <AddReminderForm campaigns={REMINDER_CAMPAIGN_OPTIONS} presets={REMINDER_HOUR_PRESETS} />
    </Card>
  );
}
