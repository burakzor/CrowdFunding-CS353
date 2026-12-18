import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

import { CAMPAIGN_STATUS } from '../_lib/constants';
import type { CreatorCampaign } from '../_lib/types';

interface CampaignListProps {
  campaigns: CreatorCampaign[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function CampaignList({ campaigns, selectedId, onSelect }: CampaignListProps) {
  return (
    <section aria-label="Your campaigns" className="flex grow basis-85 flex-col gap-2.5">
      {campaigns.map((campaign) => {
        const selected = campaign.id === selectedId;
        const status = CAMPAIGN_STATUS[campaign.status];
        return (
          <button
            key={campaign.id}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(campaign.id)}
            className={cn(
              'flex cursor-pointer flex-col gap-1.5 rounded-tile bg-surface px-4.5 py-4 text-left text-ink',
              selected ? 'border-2 border-primary' : 'border border-line hover:border-line-strong',
            )}
          >
            <span className="flex w-full justify-between gap-2">
              <strong className="text-ui">{campaign.title}</strong>
              <Badge tone={status.tone}>{status.label}</Badge>
            </span>
            <span className="text-meta text-slate">{campaign.meta}</span>
          </button>
        );
      })}
    </section>
  );
}
