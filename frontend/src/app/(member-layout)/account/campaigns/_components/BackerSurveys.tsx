'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

import type { BackerSurvey } from '../_lib/types';
import NewSurveyForm from './NewSurveyForm';
import SurveysTable from './SurveysTable';

interface BackerSurveysProps {
  surveys: BackerSurvey[];
  rewardTiers: string[];
}

/** Survey list with a toggleable "New survey" form. */
export default function BackerSurveys({ surveys, rewardTiers }: BackerSurveysProps) {
  const [formOpen, setFormOpen] = useState(false);

  return (
    <Card as="section" padding="none" className="flex flex-col gap-3.5 px-6 py-5.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">Backer surveys</h2>
        <Button variant="secondary" aria-expanded={formOpen} onClick={() => setFormOpen((open) => !open)}>
          {formOpen ? 'Cancel' : 'New survey'}
        </Button>
      </div>
      <SurveysTable surveys={surveys} />
      {formOpen ? <NewSurveyForm rewardTiers={rewardTiers} onSend={() => setFormOpen(false)} /> : null}
    </Card>
  );
}
