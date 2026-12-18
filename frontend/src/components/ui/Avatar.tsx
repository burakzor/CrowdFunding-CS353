import { cn } from '@/lib/cn';
import type { Tone } from '@/lib/sample-data/types';

export type AvatarTone = Tone | 'ink' | 'primary';

interface AvatarProps {
  initials: string;
  tone?: AvatarTone;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'hero';
  /** Decorative avatars next to a visible name should stay hidden from screen readers. */
  decorative?: boolean;
  className?: string;
}

const TONE: Record<AvatarTone, string> = {
  sage: 'bg-tone-sage text-ink',
  blue: 'bg-tone-blue text-ink',
  sand: 'bg-tone-sand text-ink',
  rose: 'bg-tone-rose text-ink',
  olive: 'bg-tone-olive text-ink',
  lilac: 'bg-tone-lilac text-ink',
  peach: 'bg-tone-peach text-ink',
  sky: 'bg-tone-sky text-ink',
  moss: 'bg-tone-moss text-ink',
  wheat: 'bg-tone-wheat text-ink',
  ink: 'bg-ink text-surface',
  primary: 'bg-primary text-surface',
};

const SIZE = {
  xs: 'size-8.5 text-xs', // 34px
  sm: 'size-9 text-xs', // 36px
  md: 'size-10 text-meta', // 40px
  lg: 'size-11 text-sm', // 44px
  xl: 'size-12 text-ui', // 48px
  '2xl': 'size-13 text-base font-display', // 52px
  hero: 'size-24 text-3xl font-display', // 96px
} as const;

export default function Avatar({ initials, tone = 'sage', size = 'md', decorative = true, className }: AvatarProps) {
  return (
    <span
      aria-hidden={decorative ? 'true' : undefined}
      className={cn('flex flex-none items-center justify-center rounded-full font-bold', TONE[tone], SIZE[size], className)}
    >
      {initials}
    </span>
  );
}
