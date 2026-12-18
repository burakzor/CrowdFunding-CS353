import type { TextareaHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export default function Textarea({ invalid = false, className, ...rest }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full resize-y rounded-field border bg-surface p-3 text-sm text-ink focus:outline-2 focus:outline-offset-1 focus:outline-primary',
        invalid ? 'border-danger' : 'border-field',
        className,
      )}
      {...rest}
    />
  );
}
