import { cn } from '@/lib/cn';

interface BalanceCardProps {
  label: string;
  amount: string;
  caption: string;
  /** `dark` = Ink card (available balance); `held` = amber amount. */
  tone?: 'default' | 'dark' | 'held';
}

const CARD = {
  default: 'border border-line bg-surface',
  held: 'border border-line bg-surface',
  dark: 'bg-ink text-surface',
} as const;

const AMOUNT = {
  default: 'text-ink',
  held: 'text-amber-text',
  dark: 'text-surface',
} as const;

/** One of the three wallet totals at the top of the page. */
export default function BalanceCard({ label, amount, caption, tone = 'default' }: BalanceCardProps) {
  const muted = tone === 'dark' ? 'text-ink-muted' : 'text-slate';
  return (
    <div className={cn('flex flex-col gap-2.5 rounded-card p-6', CARD[tone])}>
      <span className={cn('text-sm', muted)}>{label}</span>
      <span translate="no" className={cn('font-display text-display font-bold tracking-tight', AMOUNT[tone])}>
        {amount}
      </span>
      <span className={cn('text-meta', muted)}>{caption}</span>
    </div>
  );
}
