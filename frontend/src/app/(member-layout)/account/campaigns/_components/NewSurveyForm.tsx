import type { FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';

import { SURVEY_ANSWER_TYPES } from '../_lib/constants';

interface NewSurveyFormProps {
  rewardTiers: string[];
  /** Called after the survey is "sent" (no backend yet, so the form just closes). */
  onSend: () => void;
}

export default function NewSurveyForm({ rewardTiers, onSend }: NewSurveyFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSend();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl bg-mist p-4">
      <strong className="text-ui">New survey</strong>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="survey-title">Title</Label>
          <Input id="survey-title" name="title" defaultValue="Poster size preference" />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="survey-tier">Reward tier</Label>
          <Select id="survey-tier" name="rewardTier" className="w-full">
            {rewardTiers.map((tier) => (
              <option key={tier}>{tier}</option>
            ))}
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="survey-due">Due date</Label>
          <Input id="survey-due" name="due" type="date" defaultValue="2026-12-31" />
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <Label htmlFor="survey-question">Question 1</Label>
          <Input id="survey-question" name="question" defaultValue="Which size should we print?" />
        </div>
        <div className="flex flex-col gap-1.5 sm:w-50">
          <Label htmlFor="survey-answer-type">Answer type</Label>
          <Select id="survey-answer-type" name="answerType" className="w-full">
            {SURVEY_ANSWER_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </Select>
        </div>
      </div>
      <div className="flex gap-2.5">
        <Button variant="secondary">Add question</Button>
        <Button type="submit">Send to backers</Button>
      </div>
    </form>
  );
}
