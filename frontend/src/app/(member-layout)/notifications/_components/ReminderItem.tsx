import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

import type { DeadlineReminder } from '../_lib/types';

interface ReminderItemProps {
  reminder: DeadlineReminder;
}

/** A scheduled or already-sent deadline reminder. */
export default function ReminderItem({ reminder }: ReminderItemProps) {
  const sent = reminder.status === 'Sent';

  return (
    <li className={cn('flex flex-col gap-2 rounded-xl border border-line p-3.5', sent ? 'bg-mist' : 'bg-surface')}>
      <div className="flex justify-between gap-2.5">
        <strong className="text-ui">{reminder.campaign}</strong>
        <Badge tone={sent ? 'neutral' : 'success'} shape="tag">
          {reminder.status}
        </Badge>
      </div>
      <span className="text-meta text-slate">{reminder.when}</span>
      <div className="flex items-center gap-2 text-sm">
        <span className="text-body">Remind me</span>
        <span className="rounded-lg border border-line-strong bg-surface px-2.5 py-1.5 font-semibold">
          {`${reminder.hoursBefore} hours`}
        </span>
        <span className="text-body">before</span>
      </div>
    </li>
  );
}
