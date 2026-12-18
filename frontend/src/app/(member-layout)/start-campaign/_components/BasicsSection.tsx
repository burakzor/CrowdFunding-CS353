'use client';

import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import { cn } from '@/lib/cn';

import { CATEGORY_OPTIONS, SAMPLE_DRAFT } from '../_lib/sample-data';
import { durationMessage, isValidLength } from '../_lib/utils';

import FormField from './FormField';
import SectionHeading from './SectionHeading';

interface BasicsSectionProps {
  goal: string;
  startDate: string;
  deadline: string;
  lengthDays: number | null;
  onGoalChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onDeadlineChange: (value: string) => void;
}

/** Step 1: title, description, category, funding goal and run dates with a live length check. */
export default function BasicsSection({
  goal,
  startDate,
  deadline,
  lengthDays,
  onGoalChange,
  onStartDateChange,
  onDeadlineChange,
}: BasicsSectionProps) {
  const lengthOk = isValidLength(lengthDays);

  return (
    <Card as="section" className="flex flex-col gap-4">
      <SectionHeading step={1} title="Basics" />
      <FormField id="title" label="Campaign title" hint="Up to 120 characters.">
        <Input id="title" name="title" maxLength={120} defaultValue={SAMPLE_DRAFT.title} />
      </FormField>
      <FormField id="desc" label="Description">
        <Textarea id="desc" name="description" rows={4} defaultValue={SAMPLE_DRAFT.description} />
      </FormField>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField id="cat" label="Category" hint="A subcategory also appears under its parent.">
          <Select id="cat" name="category" defaultValue={SAMPLE_DRAFT.category} className="w-full">
            {CATEGORY_OPTIONS.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="goal" label="Funding goal (USD)">
          <Input
            id="goal"
            name="goal"
            type="number"
            min={1}
            value={goal}
            onChange={(event) => onGoalChange(event.target.value)}
          />
        </FormField>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField id="start" label="Start date" hint="Set when an administrator approves.">
          <Input
            id="start"
            name="startDate"
            type="date"
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
          />
        </FormField>
        <FormField id="end" label="Deadline">
          <Input
            id="end"
            name="deadline"
            type="date"
            value={deadline}
            onChange={(event) => onDeadlineChange(event.target.value)}
          />
        </FormField>
      </div>
      <p
        aria-live="polite"
        className={cn(
          'm-0 flex items-center gap-2.5 rounded-field px-3.5 py-3 text-sm font-semibold',
          lengthOk ? 'bg-primary-tint text-primary' : 'bg-danger-tint text-danger',
        )}
      >
        {durationMessage(lengthDays)}
      </p>
    </Card>
  );
}
