import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import type { Tone } from '@/lib/sample-data/types';

interface ImagePlaceholderProps {
  tone?: Tone;
  /** Shape, size, radius and inner layout classes (e.g. `aspect-16/10 rounded-panel p-3`). */
  className?: string;
  children?: ReactNode;
}

const TONE: Record<Tone, string> = {
  sage: 'bg-tone-sage',
  blue: 'bg-tone-blue',
  sand: 'bg-tone-sand',
  rose: 'bg-tone-rose',
  olive: 'bg-tone-olive',
  lilac: 'bg-tone-lilac',
  peach: 'bg-tone-peach',
  sky: 'bg-tone-sky',
  moss: 'bg-tone-moss',
  wheat: 'bg-tone-wheat',
};

/** Hatched tone block that stands in for campaign photos and videos until real media exists. */
export default function ImagePlaceholder({ tone = 'sage', className, children }: ImagePlaceholderProps) {
  return <div className={cn('bg-(image:--pattern-hatch)', TONE[tone], className)}>{children}</div>;
}
