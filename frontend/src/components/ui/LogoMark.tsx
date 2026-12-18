import { cn } from '@/lib/cn';

interface LogoMarkProps {
  className?: string;
}

/** The Seedline sprout mark (Evergreen tile). Size it with `size-*` classes; defaults to 30px. */
export default function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={cn('size-7.5 flex-none', className)}>
      <rect width="28" height="28" rx="8" className="fill-primary" />
      <path
        d="M14 21V12M14 12c0-3 2.2-5 5.5-5 0 3.3-2.2 5-5.5 5ZM14 15c0-2.6-2-4.3-5-4.3 0 2.6 2 4.3 5 4.3Z"
        className="stroke-surface"
        strokeWidth="1.8"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
