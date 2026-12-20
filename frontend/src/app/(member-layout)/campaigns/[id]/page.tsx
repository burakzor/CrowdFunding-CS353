import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { parseNumericId } from '@/lib/sample-data/campaigns';

import CampaignDetailView from './_components/CampaignDetailView';

interface CampaignContentProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Campaign',
};

async function CampaignContent({ params }: CampaignContentProps) {
  const { id } = await params;
  const campaignId = parseNumericId(id);
  if (campaignId === null) notFound();

  return <CampaignDetailView campaignId={campaignId} />;
}

export default function CampaignPage({ params }: PageProps<'/campaigns/[id]'>) {
  return (
    <Suspense fallback={<main className="mx-auto flex w-full max-w-page flex-1 px-4 pt-6 pb-24 md:px-6" />}>
      <CampaignContent params={params} />
    </Suspense>
  );
}
