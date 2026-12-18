'use client';

import { type ReactNode, useState } from 'react';

import type { CreatorCampaign } from '../_lib/types';
import CampaignList from './CampaignList';
import CampaignOverview from './CampaignOverview';

interface CampaignDashboardProps {
  campaigns: CreatorCampaign[];
  defaultSelectedId: string;
  /** Payout, surveys and shipments; shown when the selected campaign was funded. */
  fundedPanels: ReactNode;
}

/** Campaign list on the left, the selected campaign's status panels on the right. */
export default function CampaignDashboard({ campaigns, defaultSelectedId, fundedPanels }: CampaignDashboardProps) {
  const [selectedId, setSelectedId] = useState(defaultSelectedId);
  const selected = campaigns.find((c) => c.id === selectedId) ?? campaigns[0];

  return (
    <div className="flex flex-wrap items-start gap-6">
      <CampaignList campaigns={campaigns} selectedId={selected.id} onSelect={(id) => setSelectedId(id)} />
      <div className="flex min-w-0 grow-999 basis-160 flex-col gap-5">
        <CampaignOverview campaign={selected} />
        {selected.status === 'SUCCESSFUL' ? fundedPanels : null}
      </div>
    </div>
  );
}
