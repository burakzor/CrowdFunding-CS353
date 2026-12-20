import type { Metadata } from 'next';

import PageTitle from '@/components/ui/PageTitle';

import ReviewBoard from './_components/ReviewBoard';

export const metadata: Metadata = {
  title: 'Campaign review',
};

export default function CampaignReviewPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-6 pt-9 pb-24">
      <PageTitle
        title="Campaign review"
        description="Approve submitted campaigns so they go live, or reject them with a reason the creator will see."
      />
      <ReviewBoard />
    </main>
  );
}
