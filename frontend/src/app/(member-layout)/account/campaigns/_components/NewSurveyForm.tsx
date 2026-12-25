'use client';

import { type FormEvent, useState } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';
import { errorMessage } from '@/lib/http/error-message';

import { SURVEY_TYPE_LABEL } from '../_lib/constants';
import { useCreateSurvey } from '../_lib/hooks/useCreatorDashboard';
import { SURVEY_LIMITS, SURVEY_QUESTION_TYPES, type SurveyQuestionType } from '../_lib/schemas';
import type { SurveyDraftQuestion, SurveyTier } from '../_lib/types';
import { endOfDayIso, tomorrowDate } from '../_lib/utils';

interface NewSurveyFormProps {
  campaignId: number;
  tiers: SurveyTier[];
  /** Called once the survey was created and sent to the tier's backers. */
  onSent: () => void;
}

/** "New survey": title, reward tier, due date and 1–50 questions (POST /api/surveys). */
export default function NewSurveyForm({ campaignId, tiers, onSent }: NewSurveyFormProps) {
  const create = useCreateSurvey();
  const [title, setTitle] = useState('');
  const [pickedTier, setPickedTier] = useState<string | null>(null);
  // Derived, so the default follows the tiers when they load or change.
  const tierNo = pickedTier ?? String(tiers[0]?.tierNo ?? '');
  const [dueDate, setDueDate] = useState('');
  const [nextKey, setNextKey] = useState(2);
  const [questions, setQuestions] = useState<SurveyDraftQuestion[]>([{ key: 1, text: '', type: 'SHORT_TEXT' }]);
  const minDate = tomorrowDate();

  function updateQuestion(key: number, change: Partial<SurveyDraftQuestion>) {
    setQuestions((current) => current.map((q) => (q.key === key ? { ...q, ...change } : q)));
  }

  function addQuestion() {
    setQuestions((current) => [...current, { key: nextKey, text: '', type: 'SHORT_TEXT' }]);
    setNextKey((key) => key + 1);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    create.mutate(
      {
        campaignId,
        tierNo: Number(tierNo),
        title: title.trim(),
        dueDate: endOfDayIso(dueDate),
        questions: questions.map((q) => ({ text: q.text.trim(), type: q.type })),
      },
      { onSuccess: () => onSent() },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl bg-mist p-4">
      <strong className="text-ui">New survey</strong>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="survey-title">Title</Label>
          <Input
            id="survey-title"
            name="title"
            required
            maxLength={SURVEY_LIMITS.title}
            placeholder="Poster size preference"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="survey-tier">Reward tier</Label>
          <Select
            id="survey-tier"
            name="tierNo"
            className="w-full"
            value={tierNo}
            onChange={(event) => setPickedTier(event.target.value)}
          >
            {tiers.map((tier) => (
              <option key={tier.tierNo} value={tier.tierNo}>
                {tier.title}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="survey-due">Due date</Label>
          <Input
            id="survey-due"
            name="dueDate"
            type="date"
            required
            min={minDate}
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </div>
      </div>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {questions.map((question, index) => (
          <li key={question.key} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <Label htmlFor={`survey-question-${question.key}`}>{`Question ${index + 1}`}</Label>
              <Input
                id={`survey-question-${question.key}`}
                required
                maxLength={SURVEY_LIMITS.question}
                placeholder="Which size should we print?"
                value={question.text}
                onChange={(event) => updateQuestion(question.key, { text: event.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5 sm:w-44">
              <Label htmlFor={`survey-type-${question.key}`}>Answer type</Label>
              <Select
                id={`survey-type-${question.key}`}
                className="w-full"
                value={question.type}
                onChange={(event) => updateQuestion(question.key, { type: event.target.value as SurveyQuestionType })}
              >
                {SURVEY_QUESTION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {SURVEY_TYPE_LABEL[type]}
                  </option>
                ))}
              </Select>
            </div>
            {questions.length > SURVEY_LIMITS.minQuestions ? (
              <Button
                variant="secondary"
                aria-label={`Remove question ${index + 1}`}
                onClick={() => setQuestions((current) => current.filter((q) => q.key !== question.key))}
              >
                Remove
              </Button>
            ) : null}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2.5">
        <Button variant="secondary" disabled={questions.length >= SURVEY_LIMITS.maxQuestions} onClick={addQuestion}>
          Add question
        </Button>
        <Button type="submit" disabled={create.isPending || !tierNo}>
          {create.isPending ? 'Sending…' : 'Send to backers'}
        </Button>
      </div>
      {create.isError ? (
        <span role="alert" className="text-meta text-danger">
          {errorMessage(create.error)}
        </span>
      ) : null}
    </form>
  );
}
