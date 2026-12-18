import type { SelectHTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  fieldSize?: 'sm' | 'md';
}

export default function Select({ fieldSize = 'md', className, ...rest }: SelectProps) {
  return (
    <select
      className={cn(
        'min-w-0 rounded-field border border-field bg-surface text-ink focus:outline-2 focus:outline-offset-1 focus:outline-primary',
        fieldSize === 'sm' ? 'h-9.5 rounded-lg px-2 text-meta' : 'h-11 px-3 text-sm',
        className,
      )}
      {...rest}
    />
  );
}
