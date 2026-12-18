'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Select from '@/components/ui/Select';

import ClockIcon from './ClockIcon';

interface DeadlineReminderProps {
  endsAt: string;
}

const REMINDER_OPTIONS = [
  { hours: '1', label: '1 hour before' },
  { hours: '6', label: '6 hours before' },
  { hours: '24', label: '24 hours before' },
  { hours: '48', label: '48 hours before' },
  { hours: '72', label: '72 hours before' },
];

/** Pick how long before the deadline to be reminded, then toggle the reminder (local state for now). */
export default function DeadlineReminder({ endsAt }: DeadlineReminderProps) {
  const [hours, setHours] = useState('48');
  const [reminded, setReminded] = useState(false);

  return (
    <div className="flex flex-col gap-2.5 rounded-xl bg-mist p-3.5">
      <label htmlFor="deadline-reminder" className="flex items-center gap-2 text-sm font-semibold">
        <ClockIcon className="text-amber-text" />
        <span>Deadline reminder</span>
      </label>
      <div className="flex gap-2">
        <Select
          id="deadline-reminder"
          value={hours}
          onChange={(event) => {
            setHours(event.target.value);
            setReminded(false);
          }}
          className="flex-1 border-line-strong"
        >
          {REMINDER_OPTIONS.map((option) => (
            <option key={option.hours} value={option.hours}>
              {option.label}
            </option>
          ))}
        </Select>
        <Button
          variant={reminded ? 'tint' : 'secondary'}
          aria-pressed={reminded}
          onClick={() => setReminded((value) => !value)}
        >
          {reminded ? 'Reminder set' : 'Remind me'}
        </Button>
      </div>
      <span className="text-meta text-slate">{`Ends ${endsAt}`}</span>
    </div>
  );
}
