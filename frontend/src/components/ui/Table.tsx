import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface TableProps {
  children: ReactNode;
  /** Minimum width before the table scrolls horizontally, e.g. `min-w-160`. */
  className?: string;
}

/** Data table. Wrap it in `overflow-x-auto` where it may be wider than its container. */
export default function Table({ children, className }: TableProps) {
  return <table className={cn('w-full border-collapse text-sm', className)}>{children}</table>;
}
