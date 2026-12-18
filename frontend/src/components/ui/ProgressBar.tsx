import { cn } from '@/lib/cn';

interface ProgressBarProps {
  /** Percentage; values above 100 render as a full bar. */
  value: number;
  tone?: 'primary' | 'amber' | 'muted' | 'bright';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** Accessible name, e.g. "Funding progress". */
  label?: string;
  /** Track colour; `dark` for bars on Ink surfaces. */
  track?: 'light' | 'dark';
}

const FILL = {
  primary: 'bg-primary',
  amber: 'bg-amber',
  muted: 'bg-muted',
  bright: 'bg-primary-bright',
} as const;

const HEIGHT = {
  xs: 'h-1.25', // 5px
  sm: 'h-1.5', // 6px
  md: 'h-2', // 8px
  lg: 'h-2.5', // 10px
} as const;

export default function ProgressBar({ value, tone = 'primary', size = 'sm', label, track = 'light' }: ProgressBarProps) {
  const width = Math.max(0, Math.min(value, 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={width}
      className={cn('w-full overflow-hidden rounded-full', track === 'dark' ? 'bg-surface/15' : 'bg-line', HEIGHT[size])}
    >
      {/* Inline style is allowed for the dynamic width (R-5.1). */}
      <div className={cn('h-full rounded-full', FILL[tone])} style={{ width: `${width}%` }} />
    </div>
  );
}
