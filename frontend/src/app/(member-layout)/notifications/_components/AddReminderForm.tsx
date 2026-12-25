'use client';

import { type FormEvent, useState } from 'react';

import { useMyPledges } from '@/app/(member-layout)/_lib/hooks/useMyPledges';
import { useSetReminder } from '@/app/(member-layout)/_lib/hooks/useReminders';
import { MAX_REMINDER_HOURS, type Reminder, reminderHoursSchema } from '@/app/(member-layout)/_lib/schemas';
import { hoursText, hoursUntil, quickReminderHours } from '@/app/(member-layout)/_lib/utils';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';
import { cn } from '@/lib/cn';
import { formatShortDate } from '@/lib/format';
import { errorMessage } from '@/lib/http/error-message';

import { REMINDER_HOUR_PRESETS } from '../_lib/constants';

interface AddReminderFormProps {
  /** Reminders the member already has; their campaigns are left out of the picker. */
  existing: Reminder[];
}

/**
 * "Add a reminder" form: picks one of the live campaigns the member backed that has no reminder yet
 * (PUT /api/reminders/{campaignId}). Reminders on other campaigns are set from the campaign page.
 */
export default function AddReminderForm({ existing }: AddReminderFormProps) {
  const pledges = useMyPledges();
  const setReminder = useSetReminder();
  const [campaignId, setCampaignId] = useState('');
  // null = suggest a time that still fits the selected campaign until the member picks one.
  const [pickedHours, setPickedHours] = useState<string | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  const taken = new Set(existing.map((reminder) => reminder.campaignId));
  const options = (pledges.data ?? []).filter(
    (pledge) =>
      pledge.campaignStatus === 'LIVE' &&
      pledge.status === 'HELD' &&
      !taken.has(pledge.campaignId) &&
      // Nothing can be set in the last hour.
      quickReminderHours(pledge.deadline) !== null,
  );
  const selected = options.find((o) => String(o.campaignId) === campaignId) ?? options[0];
  const selectedId = String(selected?.campaignId ?? '');
  const deadline = selected?.deadline ?? null;
  const hoursLeft = hoursUntil(deadline);
  const hours = pickedHours ?? String(quickReminderHours(deadline) ?? '');

  /** An error about the previous choice says nothing about the new one. */
  function clearErrors() {
    setInputError(null);
    setReminder.reset();
  }

  function pickHours(next: string) {
    setPickedHours(next);
    clearErrors();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = reminderHoursSchema.safeParse(hours);
    if (!parsed.success) {
      setInputError(parsed.error.issues[0]?.message ?? 'Enter a number of hours.');
      return;
    }
    if (!selected) return;
    if (parsed.data >= hoursLeft) {
      setInputError(`That time has passed: the campaign ends in about ${hoursText(Math.floor(hoursLeft))}.`);
      return;
    }
    setReminder.mutate(
      { campaignId: selected.campaignId, hoursBefore: parsed.data },
      { onSuccess: () => setPickedHours(null) },
    );
  }

  if (pledges.isSuccess && options.length === 0) {
    return (
      <p className="m-0 border-t border-line pt-3.5 text-meta text-slate">
        To add a reminder, open a live campaign and choose when to be reminded before it ends.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 border-t border-line pt-3.5">
      <strong className="text-ui">Add a reminder</strong>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="rem-camp">Campaign you backed</Label>
        <Select
          id="rem-camp"
          name="campaign"
          value={selectedId}
          disabled={options.length === 0}
          onChange={(event) => {
            setCampaignId(event.target.value);
            clearErrors();
          }}
        >
          {options.map((pledge) => (
            <option key={pledge.campaignId} value={pledge.campaignId}>
              {pledge.deadline
                ? `${pledge.campaignTitle} — ends ${formatShortDate(pledge.deadline)}`
                : pledge.campaignTitle}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="rem-hours">Hours before the deadline</Label>
        <div className="flex gap-2">
          <div className="w-24 flex-none">
            <Input
              id="rem-hours"
              name="hours"
              type="number"
              min={1}
              max={MAX_REMINDER_HOURS}
              value={hours}
              aria-invalid={inputError ? true : undefined}
              aria-describedby={inputError ? 'rem-hours-error' : undefined}
              onChange={(event) => pickHours(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {REMINDER_HOUR_PRESETS.map((preset) => {
              const active = String(preset) === hours;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={active}
                  disabled={preset >= hoursLeft}
                  onClick={() => pickHours(String(preset))}
                  className={cn(
                    'h-11 cursor-pointer rounded-field border px-3 text-meta font-semibold disabled:cursor-not-allowed disabled:border-line disabled:bg-mist disabled:text-muted',
                    active ? 'border-primary bg-primary-tint text-primary' : 'border-line-strong bg-surface text-ink',
                  )}
                >
                  {`${preset}h`}
                </button>
              );
            })}
          </div>
        </div>
        {inputError ? (
          <span id="rem-hours-error" className="text-meta text-danger">
            {inputError}
          </span>
        ) : null}
      </div>
      <Button type="submit" size="lg" disabled={!selected || setReminder.isPending}>
        {setReminder.isPending ? 'Saving…' : 'Save reminder'}
      </Button>
      {setReminder.isError ? (
        <span role="alert" className="text-meta text-danger">
          {errorMessage(setReminder.error)}
        </span>
      ) : null}
    </form>
  );
}
