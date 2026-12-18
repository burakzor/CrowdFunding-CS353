import { cn } from '@/lib/cn';

interface PayoutTileProps {
  label: string;
  value: string;
  caption: string;
  tone?: 'default' | 'fee' | 'dark';
}

export default function PayoutTile({ label, value, caption, tone = 'default' }: PayoutTileProps) {
  const dark = tone === 'dark';
  return (
    <div
      className={cn(
        'flex flex-col gap-1.5 rounded-card p-5',
        dark ? 'bg-ink text-surface' : 'border border-line bg-surface',
      )}
    >
      <span className={cn('text-meta', dark ? 'text-ink-muted' : 'text-slate')}>{label}</span>
      <span translate="no" className={cn('font-display text-title font-bold', tone === 'fee' && 'text-amber-text')}>
        {value}
      </span>
      <span className={cn('text-meta', dark ? 'text-ink-muted' : 'text-slate')}>{caption}</span>
    </div>
  );
}
