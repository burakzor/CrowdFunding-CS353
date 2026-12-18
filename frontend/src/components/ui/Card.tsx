import type { HTMLAttributes } from 'react';

import { cn } from '@/lib/cn';

interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article' | 'aside' | 'li';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PADDING = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
} as const;

/** White surface with the standard border and 18px radius. Generic wrapper, forwards props. */
export default function Card({ as: Tag = 'div', padding = 'lg', className, ...rest }: CardProps) {
  return (
    <Tag className={cn('rounded-card border border-line bg-surface', PADDING[padding], className)} {...rest} />
  );
}
