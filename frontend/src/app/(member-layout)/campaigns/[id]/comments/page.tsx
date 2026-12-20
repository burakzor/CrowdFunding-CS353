import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { parseNumericId } from '@/lib/sample-data/campaigns';

import CampaignCommentsView from './_components/CampaignCommentsView';

interface CampaignCommentsContentProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Questions & comments',
};

async function CampaignCommentsContent({ params }: CampaignCommentsContentProps) {
  const { id } = await params;
  const campaignId = parseNumericId(id);
  if (campaignId === null) notFound();

  return <CampaignCommentsView campaignId={campaignId} />;
}

export default function CampaignCommentsPage({ params }: PageProps<'/campaigns/[id]/comments'>) {
  return (
    <Suspense fallback={<main className="mx-auto flex w-full max-w-content flex-1 px-4 pt-8 pb-24 md:px-6" />}>
      <CampaignCommentsContent params={params} />
    </Suspense>
  );
}
