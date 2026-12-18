import Card from '@/components/ui/Card';
import { cn } from '@/lib/cn';

interface StatTileProps {
  label: string;
  value: number;
  tone?: 'ink' | 'amber' | 'primary';
}

const VALUE_TONE = {
  ink: 'text-ink',
  amber: 'text-amber-text',
  primary: 'text-primary',
} as const;

export default function StatTile({ label, value, tone = 'ink' }: StatTileProps) {
  return (
    <Card padding="none" className="flex flex-col gap-1 px-5 py-4.5">
      <span className="text-meta text-slate">{label}</span>
      <span className={cn('font-display text-3xl font-bold', VALUE_TONE[tone])}>{String(value)}</span>
    </Card>
  );
}
