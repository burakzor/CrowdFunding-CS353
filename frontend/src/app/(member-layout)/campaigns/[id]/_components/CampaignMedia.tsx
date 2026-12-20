import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import type { Tone } from '@/lib/sample-data/types';

interface CampaignMediaProps {
  tone: Tone;
}

/** Campaign video placeholder: full-bleed strip on phones, rounded panel next to the funding aside on desktop. */
export default function CampaignMedia({ tone }: CampaignMediaProps) {
  return (
    <ImagePlaceholder
      tone={tone}
      className="order-first flex h-57.5 min-w-0 items-center justify-center md:order-none md:h-auto md:min-h-105 md:shrink md:grow-999 md:basis-140 md:rounded-panel"
    >
      <span className="flex items-center gap-2 rounded-full bg-surface/90 px-4 py-2.5 text-meta font-semibold md:gap-2.5 md:px-4.5 md:py-3 md:text-sm">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-ink md:size-4.5">
          <path d="M8 5v14l11-7z" />
        </svg>
        <span>Campaign video</span>
      </span>
    </ImagePlaceholder>
  );
}
