import { cn } from '@/lib/cn';

export type ButtonVariant =
  | 'primary' // Evergreen: the main action on a screen
  | 'secondary' // white with a border
  | 'dark' // Ink
  | 'highlight' // Amber fill, Ink text (marketing CTAs on dark surfaces)
  | 'danger' // white with a red border (Reject)
  | 'outline-dark' // transparent with a light border, for dark headers
  | 'tint'; // Evergreen tint, e.g. "Following" / "Reminder set"

export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

const BASE =
  'inline-flex items-center justify-center gap-2 font-semibold no-underline transition-colors cursor-pointer disabled:cursor-not-allowed disabled:bg-line disabled:text-slate disabled:border-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const VARIANT: Record<ButtonVariant, string> = {
  primary: 'border-0 bg-primary text-surface hover:bg-primary-dark hover:text-surface',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-ink hover:text-ink',
  dark: 'border border-ink bg-ink text-surface hover:bg-ink-raised hover:text-surface',
  highlight: 'border-0 bg-amber text-ink hover:text-ink',
  danger: 'border border-danger bg-surface text-danger hover:bg-danger-tint hover:text-danger',
  'outline-dark': 'border border-ink-line bg-transparent text-surface hover:bg-ink-raised hover:text-surface',
  tint: 'border border-primary-border bg-primary-tint text-primary hover:text-primary-dark',
};

const SIZE: Record<ButtonSize, string> = {
  sm: 'h-9.5 px-3.5 text-meta rounded-field', // 38px
  md: 'h-11 px-4 text-sm rounded-field', // 44px
  lg: 'h-12 px-5 text-ui rounded-xl', // 48px
  xl: 'h-13.5 px-6 text-base font-bold rounded-xl', // 54px
};

export function buttonClasses(variant: ButtonVariant, size: ButtonSize, className?: string) {
  return cn(BASE, VARIANT[variant], SIZE[size], className);
}
