import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import type { Tone } from '@/lib/sample-data/types';

interface CampaignMediaProps {
  tone: Tone;
  title: string;
  category: string;
  creatorName: string;
}

/** Editorial campaign cover banner shown beside the funding panel (text-backed projects have no uploaded video). */
export default function CampaignMedia({ tone, title, category, creatorName }: CampaignMediaProps) {
  return (
    <ImagePlaceholder
      tone={tone}
      className="order-first flex min-h-57.5 min-w-0 flex-col justify-between p-6 md:order-none md:h-auto md:min-h-105 md:shrink md:grow-999 md:basis-140 md:rounded-panel md:p-9"
    >
      <span className="self-start rounded-full bg-surface/85 px-3 py-1 text-xs font-semibold tracking-wider text-ink uppercase">
        {category}
      </span>
      <div className="flex max-w-130 flex-col gap-2">
        <span className="font-display text-title leading-tight font-bold tracking-tight text-ink md:text-4xl">
          {title}
        </span>
        <span className="text-sm font-medium text-ink/75">{`Created by ${creatorName}`}</span>
      </div>
    </ImagePlaceholder>
  );
}
