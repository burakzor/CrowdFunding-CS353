'use client';

import { useState } from 'react';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

import { useCampaignSurveys } from '../_lib/hooks/useCreatorDashboard';
import type { Survey } from '../_lib/schemas';
import type { SurveyTier } from '../_lib/types';
import NewSurveyForm from './NewSurveyForm';
import SurveyAnswersPanel from './SurveyAnswersPanel';
import SurveysTable from './SurveysTable';

interface BackerSurveysProps {
  campaignId: number;
  /** Reward tiers a survey can be sent to. */
  tiers: SurveyTier[];
}

/** Survey list (GET /api/surveys?campaignId=), a toggleable "New survey" form and the selected survey's answers. */
export default function BackerSurveys({ campaignId, tiers }: BackerSurveysProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [viewing, setViewing] = useState<Survey | null>(null);
  const { data: surveys, isPending, isError, error, refetch } = useCampaignSurveys(campaignId);

  return (
    <Card as="section" padding="none" className="flex flex-col gap-3.5 px-6 py-5.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">Backer surveys</h2>
        <Button
          variant="secondary"
          aria-expanded={formOpen}
          disabled={tiers.length === 0}
          onClick={() => setFormOpen((open) => !open)}
        >
          {formOpen ? 'Cancel' : 'New survey'}
        </Button>
      </div>
      {isError ? (
        <QueryErrorMessage key="error" error={error} subject="the surveys" onRetry={() => void refetch()} />
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 text-sm text-slate">
          Loading surveys…
        </p>
      ) : null}
      {surveys && surveys.length === 0 ? (
        <p key="empty" className="m-0 text-sm text-slate">
          No surveys yet. Ask backers of a reward tier for sizes, colours or other details you need to ship.
        </p>
      ) : null}
      {surveys && surveys.length > 0 ? (
        <SurveysTable
          key="table"
          surveys={surveys}
          viewing={viewing}
          onView={(survey) => setViewing((current) => (current?.surveyNo === survey.surveyNo && current.tierNo === survey.tierNo ? null : survey))}
        />
      ) : null}
      {viewing ? (
        <SurveyAnswersPanel
          key={`${viewing.tierNo}-${viewing.surveyNo}`}
          campaignId={campaignId}
          tierNo={viewing.tierNo}
          surveyNo={viewing.surveyNo}
          title={viewing.title}
        />
      ) : null}
      {formOpen ? <NewSurveyForm campaignId={campaignId} tiers={tiers} onSent={() => setFormOpen(false)} /> : null}
    </Card>
  );
}
