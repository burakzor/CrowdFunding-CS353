import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';

import { ANSWER_MAX_LENGTH, type BackerSurvey } from '../_lib/schemas';

/** `SubmitAnswersRequest` allows 5000 characters; the backend caps SHORT_TEXT answers at 255. */
const SHORT_TEXT_MAX = 255;

type Question = BackerSurvey['questions'][number];

interface SurveyQuestionProps {
  id: string;
  number: number;
  question: Question;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

/** One survey question, with the input its answer type needs. */
export default function SurveyQuestion({ id, number, question, value, disabled, onChange }: SurveyQuestionProps) {
  const label = `${number}. ${question.text}`;

  if (question.type === 'YES_NO') {
    return (
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0" disabled={disabled}>
        <legend className="mb-1.5 text-meta font-semibold text-body">{label}</legend>
        <div className="flex gap-4 text-sm">
          {['Yes', 'No'].map((option) => (
            <label key={option} className="flex items-center gap-2">
              <input
                type="radio"
                name={id}
                value={option}
                required
                checked={value.toLowerCase() === option.toLowerCase()}
                onChange={() => onChange(option)}
                className="accent-primary"
              />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {question.type === 'LONG_TEXT' ? (
        <Textarea
          key="long"
          id={id}
          rows={3}
          required
          maxLength={ANSWER_MAX_LENGTH}
          disabled={disabled}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input
          key="short"
          id={id}
          required
          disabled={disabled}
          type={question.type === 'NUMBER' ? 'number' : question.type === 'DATE' ? 'date' : 'text'}
          step={question.type === 'NUMBER' ? 'any' : undefined}
          maxLength={question.type === 'SHORT_TEXT' ? SHORT_TEXT_MAX : undefined}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}
