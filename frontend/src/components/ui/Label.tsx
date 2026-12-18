import type { LabelHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** `form` = 14px semibold ink (auth forms); `field` = 13px semibold body (dense panels). */
  variant?: 'form' | 'field';
}

export default function Label({ variant = 'field', className, ...rest }: LabelProps) {
  return (
    <label
      className={cn('font-semibold', variant === 'form' ? 'text-sm text-ink' : 'text-meta text-body', className)}
      {...rest}
    />
  );
}
