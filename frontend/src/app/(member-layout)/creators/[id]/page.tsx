import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { parseNumericId } from '@/lib/sample-data/campaigns';

import CreatorProfileView from '../_components/CreatorProfileView';

interface CreatorContentProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: 'Creator',
};

async function CreatorProfileContent({ params }: CreatorContentProps) {
  const { id } = await params;
  const creatorId = parseNumericId(id);
  if (creatorId === null) notFound();

  return <CreatorProfileView creatorId={creatorId} />;
}

export default function CreatorProfilePage({ params }: PageProps<'/creators/[id]'>) {
  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-7 px-4 pt-9 pb-24 md:px-6">
      <Suspense fallback={null}>
        <CreatorProfileContent params={params} />
      </Suspense>
    </main>
  );
}
