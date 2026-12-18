import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import { cn } from '@/lib/cn';

import { SURVEY_DUE } from '../_lib/constants';
import { SAMPLE_SURVEY_ANSWERS } from '../_lib/sample-data';

interface SurveyPanelProps {
  answered: boolean;
  onSubmit: () => void;
}

/** Backer survey with the shipping questions; answers stay editable until the due date. */
export default function SurveyPanel({ answered, onSubmit }: SurveyPanelProps) {
  const answers = SAMPLE_SURVEY_ANSWERS;

  return (
    <Card as="section" padding="none" className="px-6 py-5.5">
      <form
        className="flex flex-col gap-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 font-display text-lg font-bold">Survey · Shipping details</h2>
          <span className={cn('text-meta font-semibold', answered ? 'text-primary' : 'text-amber-text')}>
            {answered ? 'Answered' : 'Not answered yet'}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="survey-address">1. Full shipping address</Label>
          <Input id="survey-address" name="address" defaultValue={answers.address} autoComplete="street-address" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="survey-phone">2. Phone for the courier</Label>
            <Input id="survey-phone" name="phone" type="tel" defaultValue={answers.phone} autoComplete="tel" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="survey-copies">3. Number of copies</Label>
            <Input id="survey-copies" name="copies" type="number" min={1} defaultValue={answers.copies} />
          </div>
        </div>
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1.5 text-meta font-semibold text-body">4. Add a signed bookplate?</legend>
          <div className="flex gap-4 text-sm">
            <label className="flex items-center gap-2">
              <input type="radio" name="bookplate" value="yes" defaultChecked={answers.bookplate === 'yes'} className="accent-primary" />
              <span>Yes</span>
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="bookplate" value="no" defaultChecked={answers.bookplate === 'no'} className="accent-primary" />
              <span>No</span>
            </label>
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit">{answered ? 'Update answers' : 'Submit answers'}</Button>
          <span className="text-meta text-slate">{SURVEY_DUE}</span>
        </div>
      </form>
    </Card>
  );
}
