'use client';

import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import type { FlatCategory } from '@/lib/catalog/schemas';
import { cn } from '@/lib/cn';

import { durationMessage, isValidLength } from '../_lib/utils';

import FormField from './FormField';
import SectionHeading from './SectionHeading';

interface BasicsSectionProps {
  title: string;
  description: string;
  categoryId: number | '';
  categories: FlatCategory[];
  goal: string;
  deadline: string;
  lengthDays: number | null;
  fieldErrors: Record<string, string>;
  disabled?: boolean;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onCategoryChange: (value: number) => void;
  onGoalChange: (value: string) => void;
  onDeadlineChange: (value: string) => void;
}

/** Step 1: title, description, category, funding goal and deadline with live 1–59 day check. */
export default function BasicsSection({
  title,
  description,
  categoryId,
  categories,
  goal,
  deadline,
  lengthDays,
  fieldErrors,
  disabled,
  onTitleChange,
  onDescriptionChange,
  onCategoryChange,
  onGoalChange,
  onDeadlineChange,
}: BasicsSectionProps) {
  const lengthOk = isValidLength(lengthDays);

  return (
    <Card as="section" className="flex flex-col gap-4">
      <SectionHeading step={1} title="Basics" />
      <FormField id="title" label="Campaign title" hint="Up to 120 characters." error={fieldErrors.title}>
        <Input
          id="title"
          name="title"
          maxLength={120}
          value={title}
          disabled={disabled}
          invalid={Boolean(fieldErrors.title)}
          placeholder="e.g. Lumo Smart Desk Lamp"
          onChange={(event) => onTitleChange(event.target.value)}
        />
      </FormField>
      <FormField id="desc" label="Description" error={fieldErrors.description}>
        <Textarea
          id="desc"
          name="description"
          rows={4}
          value={description}
          disabled={disabled}
          placeholder="Describe what you are building, why it matters, and how funds will be used."
          onChange={(event) => onDescriptionChange(event.target.value)}
        />
      </FormField>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField
          id="cat"
          label="Category"
          hint="A subcategory also appears under its parent."
          error={fieldErrors.categoryId}
        >
          <Select
            id="cat"
            name="categoryId"
            value={categoryId === '' ? '' : String(categoryId)}
            disabled={disabled}
            onChange={(event) => onCategoryChange(Number(event.target.value))}
            className="w-full"
          >
            <option value="" disabled>
              Select a category…
            </option>
            {categories.map((category) => (
              <option key={category.categoryId} value={category.categoryId}>
                {category.depth > 0 ? `↳ ${category.name} (${category.parentName})` : category.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField id="goal" label="Funding goal (USD)" error={fieldErrors.fundingGoal}>
          <Input
            id="goal"
            name="goal"
            type="number"
            min={1}
            step="0.01"
            value={goal}
            disabled={disabled}
            invalid={Boolean(fieldErrors.fundingGoal)}
            placeholder="10000"
            onChange={(event) => onGoalChange(event.target.value)}
          />
        </FormField>
      </div>
      <div className="grid gap-3.5 sm:grid-cols-2">
        <FormField id="end" label="Deadline" hint="Up to 59 days from today (1–59 days)." error={fieldErrors.deadlineDate}>
          <Input
            id="end"
            name="deadline"
            type="date"
            value={deadline}
            disabled={disabled}
            invalid={Boolean(fieldErrors.deadlineDate)}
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
