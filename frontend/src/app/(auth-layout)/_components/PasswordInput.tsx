'use client';

import { useState } from 'react';

import { cn } from '@/lib/cn';

interface PasswordInputProps {
  id: string;
  name: string;
  autoComplete: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  /** Accessible subject for the toggle button, e.g. `"password"` or `"confirm password"`. */
  toggleSubject?: string;
}

/** 50px password input with an inside-border show/hide toggle button. */
export default function PasswordInput({
  id,
  name,
  autoComplete,
  placeholder,
  value,
  onChange,
  invalid,
  toggleSubject = 'password',
}: PasswordInputProps) {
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
        name={name}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange(event.target.value)}
        className="h-full min-w-0 flex-1 rounded-field border-0 bg-transparent px-3.5 text-ui text-ink focus:outline-none"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? `Hide ${toggleSubject}` : `Show ${toggleSubject}`}
        aria-pressed={visible}
        className="flex h-10.5 w-11 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-slate hover:text-ink"
      >
        {visible ? (
          <svg
            key="eye-off"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.4 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.6 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
            <line x1="2" y1="2" x2="22" y2="22" />
          </svg>
        ) : (
          <svg
            key="eye-open"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}
