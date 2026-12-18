import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

import BrandLogo from './BrandLogo';

interface AuthColumnProps {
  /** `sm` = 420px (Log in), `md` = 460px (Register). */
  width: 'sm' | 'md';
  children: ReactNode;
}

const WIDTH = {
  sm: 'max-w-105 gap-7',
  md: 'max-w-115 gap-6.5',
} as const;

/** Right-hand form column. Shows the dark wordmark when the brand panel is hidden (< 900px). */
export default function AuthColumn({ width, children }: AuthColumnProps) {
  return (
    <main className="flex flex-1 basis-120 items-center justify-center px-6 py-12">
      <div className={cn('flex w-full flex-col', WIDTH[width])}>
        <BrandLogo tone="dark" className="flex nav:hidden" />
        {children}
      </div>
    </main>
  );
}
