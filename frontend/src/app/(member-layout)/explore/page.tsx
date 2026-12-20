import type { Metadata } from 'next';
import { Suspense } from 'react';

import CampaignBrowser from './_components/CampaignBrowser';

export const metadata: Metadata = {
  title: 'Explore campaigns',
};

/** Explore: search header, then the filterable, sortable live campaign list. */
export default function ExplorePage() {
  return (
    <main className="flex flex-1 flex-col">
      <Suspense fallback={<div className="mx-auto w-full max-w-page px-6 py-10 text-sm text-slate">Loading campaigns…</div>}>
        <CampaignBrowser />
      </Suspense>
    </main>
  );
}
