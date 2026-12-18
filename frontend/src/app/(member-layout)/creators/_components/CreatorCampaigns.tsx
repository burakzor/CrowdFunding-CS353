'use client';

import { useState } from 'react';

import PillToggle from '@/components/ui/PillToggle';

import type { CreatorCampaign, CreatorCampaignStatus } from '../_lib/types';
import CreatorCampaignCard from './CreatorCampaignCard';

type CampaignFilter = 'all' | CreatorCampaignStatus;

interface CreatorCampaignsProps {
  creatorName: string;
  campaigns: CreatorCampaign[];
}

const FILTERS: { id: CampaignFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'live', label: 'Live' },
  { id: 'ended', label: 'Ended' },
];

function filterCampaigns(campaigns: CreatorCampaign[], filter: CampaignFilter) {
  return filter === 'all' ? campaigns : campaigns.filter((campaign) => campaign.status === filter);
}

/** "Campaigns by …" grid with All / Live / Ended filter pills. */
export default function CreatorCampaigns({ creatorName, campaigns }: CreatorCampaignsProps) {
  const [filter, setFilter] = useState<CampaignFilter>('all');
  const visible = filterCampaigns(campaigns, filter);

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="m-0 font-display text-title-sm font-bold">{`Campaigns by ${creatorName}`}</h2>
        <div role="tablist" aria-label="Filter campaigns" className="flex gap-1.5">
          {FILTERS.map((option) => (
            <PillToggle key={option.id} selected={filter === option.id} onSelect={() => setFilter(option.id)}>
              {option.label}
            </PillToggle>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((campaign) => (
          <CreatorCampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>
    </section>
  );
}
