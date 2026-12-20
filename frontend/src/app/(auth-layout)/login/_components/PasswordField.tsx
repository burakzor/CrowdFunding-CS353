'use client';

import { useState } from 'react';

import { cn } from '@/lib/cn';

interface PasswordFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}

/** Password input with a show/hide toggle inside the field border. */
export default function PasswordField({ id, value, onChange, invalid }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div
      className={cn(
        'flex h-12.5 items-center rounded-field border bg-surface pr-1 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-primary',
        invalid ? 'border-danger' : 'border-field',
      )}
    >
      <input
        id={id}
        name="password"
        type={visible ? 'text' : 'password'}
        autoComplete="current-password"
        placeholder="Enter your password"
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 rounded-field border-0 bg-transparent px-3.5 text-ui text-ink focus:outline-none"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="flex h-10.5 w-11 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-slate"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </button>
    </div>
  );
}
