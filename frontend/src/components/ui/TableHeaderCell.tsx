import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface TableHeaderCellProps {
  children: ReactNode;
  className?: string;
}

export default function TableHeaderCell({ children, className }: TableHeaderCellProps) {
  return (
    <th
      scope="col"
      className={cn(
        'border-b border-line bg-mist px-4 py-3 text-left text-xs font-bold tracking-wider text-slate uppercase',
        className,
      )}
    >
      {children}
    </th>
  );
}
