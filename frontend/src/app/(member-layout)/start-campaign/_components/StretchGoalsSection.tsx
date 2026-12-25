'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import type { StretchGoalApiResponse } from '@/lib/campaigns/detail-api';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';
import { AppError } from '@/lib/http/app-error';

import { useAddStretchGoal, useDeleteStretchGoal } from '../_lib/hooks/useCampaignDraft';
import { stretchGoalFormSchema } from '../_lib/schemas';
import FormField from './FormField';
import SectionHeading from './SectionHeading';

interface StretchGoalsSectionProps {
  campaignId: number | null;
  fundingGoal: number;
  goals: StretchGoalApiResponse[];
  disabled?: boolean;
}

function parseNumericInput(value: string): number {
  const trimmed = value.trim();
  return trimmed === '' ? Number.NaN : Number(trimmed);
}

/** Step 3: live stretch goals CRUD against `/api/campaigns/{id}/goals`. */
export default function StretchGoalsSection({ campaignId, fundingGoal, goals, disabled }: StretchGoalsSectionProps) {
  const addGoal = useAddStretchGoal(campaignId ?? 0);
  const deleteGoal = useDeleteStretchGoal(campaignId ?? 0);

  const [target, setTarget] = useState('');
  const [reward, setReward] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!campaignId) {
    return (
      <Card as="section" className="flex flex-col gap-3">
        <SectionHeading step={3} title="Stretch goals" />
        <p className="m-0 rounded-field bg-mist px-4 py-3 text-sm text-slate">
          Save your campaign draft in Step 1 to add optional stretch goals.
        </p>
      </Card>
    );
  }

  const targetAmount = parseNumericInput(target);
  const duplicate = Number.isFinite(targetAmount) && goals.some((goal) => goal.targetAmount === targetAmount);

  function handleAdd() {
    setErrorMsg(null);
    if (duplicate) {
      setErrorMsg('Each stretch goal needs a different target amount.');
      return;
    }
    const parsed = stretchGoalFormSchema.safeParse({
      targetAmount,
      description: reward,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Enter a valid target and reward description.');
      return;
    }
    if (fundingGoal > 0 && parsed.data.targetAmount <= fundingGoal) {
      setErrorMsg('Stretch goal target must be greater than the funding goal');
      return;
    }

    addGoal.mutate(parsed.data, {
      onSuccess: () => {
        setTarget('');
        setReward('');
      },
      onError: (error) => {
        setErrorMsg(
          AppError.is(error)
            ? error.fieldErrors[0]?.message ?? error.userMessage ?? 'Could not add stretch goal.'
            : 'Could not add stretch goal.',
        );
      },
    });
  }

  const sorted = [...goals].sort((a, b) => a.targetAmount - b.targetAmount);

  return (
    <Card as="section" className="flex flex-col gap-4">
      <SectionHeading step={3} title="Stretch goals" />
      {sorted.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {sorted.map((goal) => {
            const belowFundingGoal = !disabled && fundingGoal > 0 && goal.targetAmount <= fundingGoal;
            return (
              <li
                key={goal.goalNo}
                className={cn(
                  'flex items-center justify-between gap-3.5 rounded-xl border px-3.5 py-3',
                  belowFundingGoal ? 'border-danger/40 bg-danger-tint/40' : 'border-line',
                )}
              >
                <div className="flex flex-wrap items-center gap-3.5">
                  <strong className="min-w-22.5 font-display" translate="no">
                    {formatCurrency(goal.targetAmount)}
                  </strong>
                  <span className="text-sm text-body">{goal.description}</span>
                  {belowFundingGoal ? (
                    <span className="text-xs font-semibold text-danger">Must exceed funding goal</span>
                  ) : null}
                </div>
                {!disabled ? (
                  <button
                    type="button"
                    onClick={() => deleteGoal.mutate(goal.goalNo)}
                    className="cursor-pointer border-0 bg-transparent text-meta font-semibold text-danger hover:underline"
                  >
                    Remove
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="m-0 text-sm text-slate">No stretch goals yet. Stretch goals are optional.</p>
      )}
      {!disabled ? (
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <FormField id="sgt" label="Target amount ($)" className="sm:w-45 sm:flex-none">
            <Input
              id="sgt"
              type="number"
              min="1"
              step="0.01"
              value={target}
              onChange={(event) => {
                setTarget(event.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="15000"
            />
          </FormField>
          <FormField id="sgd" label="What backers get" className="flex-1">
            <Input
              id="sgd"
              value={reward}
              onChange={(event) => {
                setReward(event.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="e.g. A second colourway in every kit"
            />
          </FormField>
          <Button variant="secondary" disabled={addGoal.isPending} onClick={handleAdd} className="flex-none">
            {addGoal.isPending ? 'Adding…' : 'Add goal'}
          </Button>
        </div>
      ) : null}
      <span
        aria-live="polite"
        className={cn('text-meta', !disabled && (errorMsg || duplicate) ? 'text-danger' : 'text-slate')}
      >
        {!disabled && errorMsg
          ? errorMsg
          : !disabled && duplicate
            ? 'Each stretch goal needs a different target amount.'
            : 'Goals unlock automatically when pledges pass their target.'}
      </span>
    </Card>
  );
}
