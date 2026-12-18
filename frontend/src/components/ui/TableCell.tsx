import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface TableCellProps {
  children?: ReactNode;
  className?: string;
}

export default function TableCell({ children, className }: TableCellProps) {
  return <td className={cn('border-b border-line px-4 py-3.5 align-middle', className)}>{children}</td>;
}
