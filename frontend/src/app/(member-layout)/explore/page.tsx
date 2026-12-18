import type { Metadata } from 'next';

import { SAMPLE_CAMPAIGNS } from '@/lib/sample-data/campaigns';

import CampaignBrowser from './_components/CampaignBrowser';
import ExploreHeader from './_components/ExploreHeader';
import LoadMoreButton from './_components/LoadMoreButton';

export const metadata: Metadata = {
  title: 'Explore campaigns',
};

/** Explore: search header, then the filterable, sortable campaign list. */
export default function ExplorePage() {
  // Design sample data; replace with a `basicFetch` fetcher in `_lib/api.ts` once the API exists.
  const campaigns = SAMPLE_CAMPAIGNS;

  return (
    <main className="flex flex-1 flex-col">
      <ExploreHeader />
      <CampaignBrowser campaigns={campaigns}>
        <LoadMoreButton />
      </CampaignBrowser>
    </main>
  );
}
