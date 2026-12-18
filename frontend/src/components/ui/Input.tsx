import type { InputHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /** `md` = 44px (panels), `lg` = 50px (auth forms). */
  fieldSize?: 'md' | 'lg';
  invalid?: boolean;
}

export default function Input({ fieldSize = 'md', invalid = false, className, ...rest }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full min-w-0 rounded-field border bg-surface px-3 text-ink focus:outline-2 focus:outline-offset-1 focus:outline-primary read-only:bg-mist read-only:text-body',
        fieldSize === 'lg' ? 'h-12.5 px-3.5 text-ui' : 'h-11 text-sm',
        invalid ? 'border-danger' : 'border-field',
        className,
      )}
      {...rest}
    />
  );
}
