'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';

import type { DraftStretchGoal } from '../_lib/types';
import { sortByTarget } from '../_lib/utils';

import FormField from './FormField';
import SectionHeading from './SectionHeading';

interface StretchGoalsSectionProps {
  goals: DraftStretchGoal[];
  onAdd: (goal: DraftStretchGoal) => void;
}

const INITIAL_TARGET = '50000';

/** Step 3: stretch goals sorted by target, plus an inline "Add goal" row with duplicate-target check. */
export default function StretchGoalsSection({ goals, onAdd }: StretchGoalsSectionProps) {
  const [target, setTarget] = useState(INITIAL_TARGET);
  const [reward, setReward] = useState('');
  const targetAmount = Number.parseFloat(target);
  const duplicate = goals.some((goal) => goal.target === targetAmount);

  function handleAdd() {
    const text = reward.trim();
    if (!targetAmount || duplicate || !text) return;
    onAdd({ target: targetAmount, reward: text });
    setReward('');
  }

  return (
    <Card as="section" className="flex flex-col gap-4">
      <SectionHeading step={3} title="Stretch goals" />
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {sortByTarget(goals).map((goal) => (
          <li key={goal.target} className="flex items-center gap-3.5 rounded-xl border border-line px-3.5 py-3">
            <strong className="min-w-22.5 font-display" translate="no">
              {formatCurrency(goal.target)}
            </strong>
            <span className="text-sm text-body">{goal.reward}</span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <FormField id="sgt" label="Target amount" className="sm:w-45 sm:flex-none">
          <Input id="sgt" type="number" value={target} onChange={(event) => setTarget(event.target.value)} />
        </FormField>
        <FormField id="sgd" label="What backers get" className="flex-1">
          <Input
            id="sgd"
            value={reward}
            onChange={(event) => setReward(event.target.value)}
            placeholder="e.g. A second yarn colour in every kit"
          />
        </FormField>
        <Button variant="secondary" onClick={handleAdd} className="flex-none">
          Add goal
        </Button>
      </div>
      <span aria-live="polite" className={cn('text-meta', duplicate ? 'text-danger' : 'text-slate')}>
        {duplicate
          ? 'Each stretch goal needs a different target amount.'
          : 'Goals unlock automatically when pledges pass their target.'}
      </span>
    </Card>
  );
}
