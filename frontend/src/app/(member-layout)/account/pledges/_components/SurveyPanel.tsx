'use client';

import { type FormEvent, useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/cn';
import { formatDate } from '@/lib/format';
import { errorMessage } from '@/lib/http/error-message';

import { useSubmitSurveyAnswers } from '../_lib/hooks/useMyPledgeExtras';
import type { BackerSurvey } from '../_lib/schemas';
import { surveyStatus } from '../_lib/utils';
import SurveyQuestion from './SurveyQuestion';

interface SurveyPanelProps {
  survey: BackerSurvey;
}

/**
 * A creator's survey for this pledge; every question is required and answers stay editable until the
 * due date. Once closed, the saved answers are listed read-only.
 */
export default function SurveyPanel({ survey }: SurveyPanelProps) {
  const [answers, setAnswers] = useState<Record<number, string>>(() =>
    Object.fromEntries(survey.questions.map((q) => [q.questionNo, q.answer ?? ''])),
  );
  const [saved, setSaved] = useState(false);
  const submit = useSubmitSurveyAnswers();
  const locked = !survey.open;

  function setAnswer(questionNo: number, value: string) {
    setAnswers((current) => ({ ...current, [questionNo]: value }));
    setSaved(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit.mutate(
      {
        campaignId: survey.campaignId,
        surveyNo: survey.surveyNo,
        answers: survey.questions.map((q) => ({ questionNo: q.questionNo, answer: (answers[q.questionNo] ?? '').trim() })),
      },
      { onSuccess: () => setSaved(true) },
    );
  }

  const status = surveyStatus(survey);
  const due = locked
    ? `Closed on ${formatDate(survey.dueDate)}.`
    : `Due ${formatDate(survey.dueDate)} · your answers can be edited until then.`;

  return (
    <Card as="section" padding="none" className="px-6 py-5.5">
      <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 font-display text-lg font-bold">{`Survey · ${survey.title}`}</h2>
          <span className={cn('text-meta font-semibold', status.done ? 'text-primary' : 'text-amber-text')}>
            {status.label}
          </span>
        </div>
        {locked ? (
          <dl key="answers" className="m-0 flex flex-col gap-3">
            {survey.questions.map((question, index) => (
              <div key={question.questionNo} className="flex flex-col gap-0.5">
                <dt className="text-meta font-semibold text-body">{`${index + 1}. ${question.text}`}</dt>
                {question.answer?.trim() ? (
                  <dd key="answer" className="m-0 text-ui text-ink">
                    {question.answer}
                  </dd>
                ) : (
                  <dd key="none" className="m-0 text-sm text-slate">
                    Not answered
                  </dd>
                )}
              </div>
            ))}
          </dl>
        ) : (
          survey.questions.map((question, index) => (
            <SurveyQuestion
              key={question.questionNo}
              id={`survey-${survey.campaignId}-${survey.surveyNo}-${question.questionNo}`}
              number={index + 1}
              question={question}
              value={answers[question.questionNo] ?? ''}
              disabled={false}
              onChange={(value) => setAnswer(question.questionNo, value)}
            />
          ))
        )}
        <div className="flex flex-wrap items-center gap-3">
          {locked ? null : (
            <Button type="submit" disabled={submit.isPending}>
              {submit.isPending ? 'Saving…' : survey.answered ? 'Update answers' : 'Submit answers'}
            </Button>
          )}
          <span className="text-meta text-slate">{due}</span>
        </div>
        {submit.isError ? (
          <span role="alert" className="text-meta text-danger">
            {errorMessage(submit.error)}
          </span>
        ) : null}
        {saved && !submit.isError ? (
          <span role="status" className="text-meta text-primary">
            Answers saved.
          </span>
        ) : null}
      </form>
    </Card>
  );
}
