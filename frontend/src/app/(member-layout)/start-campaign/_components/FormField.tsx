import type { ReactNode } from 'react';

import Label from '@/components/ui/Label';
import { cn } from '@/lib/cn';

interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  /** Layout classes for the field wrapper (width in a row of fields). */
  className?: string;
  children: ReactNode;
}

/** Dense-panel field: 13px label, control, optional 12px hint. */
export default function FormField({ id, label, hint, className, children }: FormFieldProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <span className="text-xs text-slate">{hint}</span> : null}
    </div>
  );
}
