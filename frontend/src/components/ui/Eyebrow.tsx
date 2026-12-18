import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface EyebrowProps {
  children: ReactNode;
  tone?: 'slate' | 'primary';
  as?: 'span' | 'h2' | 'h3' | 'dt';
  className?: string;
}

/** Small caps section label ("Label · Inter 700 caps · 12–13" in the style guide). */
export default function Eyebrow({ children, tone = 'slate', as: Tag = 'span', className }: EyebrowProps) {
  return (
    <Tag
      className={cn(
        'm-0 text-xs font-bold tracking-wider uppercase',
        tone === 'primary' ? 'text-primary' : 'text-slate',
        className,
      )}
    >
      {children}
    </Tag>
  );
}
