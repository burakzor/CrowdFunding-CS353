'use client';

import { useState, type ReactNode } from 'react';

import { SAMPLE_DRAFT, SAMPLE_STRETCH_GOALS } from '../_lib/sample-data';
import type { DraftStretchGoal } from '../_lib/types';
import { buildSubmitChecks, campaignLengthDays } from '../_lib/utils';

import BasicsSection from './BasicsSection';
import DraftHeader from './DraftHeader';
import StretchGoalsSection from './StretchGoalsSection';
import SubmitPanel from './SubmitPanel';

interface CampaignDraftEditorProps {
  /** Server-rendered step 2 (reward tiers). */
  rewardTiers: ReactNode;
  /** Step 4 (team), which keeps its own state. */
  team: ReactNode;
}

/**
 * Owns the draft state shared by the header status, Basics, Stretch goals and the submit checklist.
 * Nothing is persisted yet: "Submit for review" only flips the local status.
 */
export default function CampaignDraftEditor({ rewardTiers, team }: CampaignDraftEditorProps) {
  const [goal, setGoal] = useState(SAMPLE_DRAFT.goal);
  const [startDate, setStartDate] = useState(SAMPLE_DRAFT.startDate);
  const [deadline, setDeadline] = useState(SAMPLE_DRAFT.deadline);
  const [stretchGoals, setStretchGoals] = useState<DraftStretchGoal[]>(SAMPLE_STRETCH_GOALS);
  const [submitted, setSubmitted] = useState(false);

  const lengthDays = campaignLengthDays(startDate, deadline);
  const checks = buildSubmitChecks(Number.parseFloat(goal) || 0, lengthDays, stretchGoals);

  return (
    <>
      <DraftHeader status={submitted ? 'pending' : 'draft'} />
      <div className="flex flex-wrap items-start gap-6">
        <div className="flex min-w-0 grow-999 basis-160 flex-col gap-5">
          <BasicsSection
            goal={goal}
            startDate={startDate}
            deadline={deadline}
            lengthDays={lengthDays}
            onGoalChange={setGoal}
            onStartDateChange={setStartDate}
            onDeadlineChange={setDeadline}
          />
          {rewardTiers}
          <StretchGoalsSection goals={stretchGoals} onAdd={(added) => setStretchGoals((current) => [...current, added])} />
          {team}
        </div>
        <SubmitPanel checks={checks} submitted={submitted} onSubmit={() => setSubmitted(true)} />
      </div>
    </>
  );
}
