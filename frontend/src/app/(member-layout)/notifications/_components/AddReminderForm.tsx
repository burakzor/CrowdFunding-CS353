'use client';

import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';
import { cn } from '@/lib/cn';

import type { ReminderCampaignOption } from '../_lib/types';

interface AddReminderFormProps {
  campaigns: ReminderCampaignOption[];
  presets: number[];
}

const DEFAULT_HOURS = '48';

function handleSubmit(event: FormEvent<HTMLFormElement>) {
  // No reminder endpoint yet: keep the form local.
  event.preventDefault();
}

/** "Add a reminder" form: campaign picker, hours input and 24h/48h/72h quick picks. */
export default function AddReminderForm({ campaigns, presets }: AddReminderFormProps) {
  const [hours, setHours] = useState(DEFAULT_HOURS);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 border-t border-line pt-3.5">
      <strong className="text-ui">Add a reminder</strong>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="rem-camp">Campaign</Label>
        <Select id="rem-camp" name="campaign" defaultValue={String(campaigns[0]?.campaignId ?? '')}>
          {campaigns.map((campaign) => (
            <option key={campaign.campaignId} value={campaign.campaignId}>
              {campaign.label}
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
              max={720}
              value={hours}
              onChange={(event) => setHours(event.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((preset) => {
              const selected = String(preset) === hours;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setHours(String(preset))}
                  className={cn(
                    'h-11 cursor-pointer rounded-field border px-3 text-meta font-semibold',
                    selected ? 'border-primary bg-primary-tint text-primary' : 'border-line-strong bg-surface text-ink',
                  )}
                >
                  {`${preset}h`}
                </button>
              );
            })}
          </div>
        </div>
      </div>
      <Button type="submit" size="lg">
        Save reminder
      </Button>
    </form>
  );
}
