'use client';

import { useState } from 'react';

import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import { cn } from '@/lib/cn';

import { checkPassword } from '../_lib/utils';

/** Sample value from the design so the strength meter shows a partial state on first render. */
const INITIAL_PASSWORD = 'seedline7';
const BARS = [0, 1, 2, 3];
/** Fill colour of the active bars by score (1 weak → 4 strong). */
const SCORE_FILL = ['bg-danger', 'bg-attention', 'bg-primary', 'bg-primary'] as const;

function barClass(index: number, score: number) {
  return index < score ? SCORE_FILL[Math.max(0, score - 1)] : 'bg-line';
}

/** New-password input with a four-step strength meter and rule checklist. */
export default function PasswordStrengthField() {
  const [password, setPassword] = useState(INITIAL_PASSWORD);
  const { rules, score } = checkPassword(password);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="reg-pass" variant="form">
        Password
      </Label>
      <Input
        id="reg-pass"
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder="At least 8 characters"
        fieldSize="lg"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <div aria-hidden="true" className="grid grid-cols-4 gap-1">
        {BARS.map((index) => (
          <span key={index} className={cn('h-1 rounded-full', barClass(index, score))} />
        ))}
      </div>
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 text-meta">
        {rules.map((rule) => (
          <li key={rule.text} className={cn('flex items-center gap-1.5', rule.ok ? 'text-primary' : 'text-slate')}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            <span>{rule.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
