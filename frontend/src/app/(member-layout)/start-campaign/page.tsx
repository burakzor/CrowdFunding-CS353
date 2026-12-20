import type { Metadata } from 'next';
import { Suspense } from 'react';

import CampaignDraftEditor from './_components/CampaignDraftEditor';

export const metadata: Metadata = {
  title: 'Start a campaign',
};

export default function StartCampaignPage() {
  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-6 px-6 pt-9 pb-24">
      <Suspense fallback={<div className="py-10 text-sm text-slate">Loading campaign editor…</div>}>
        <CampaignDraftEditor />
      </Suspense>
    </main>
  );
}
