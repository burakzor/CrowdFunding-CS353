import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { parseIdParam } from '../_lib/utils';
import PledgeSuccessScreen from './_components/PledgeSuccessScreen';

interface PledgeSuccessContentProps {
  params: Promise<{ id: string }>;
}

const SHELL = <main className="mx-auto flex w-full max-w-190 flex-1 px-6 pt-14 pb-24" />;

async function PledgeSuccessContent({ params }: PledgeSuccessContentProps) {
  const { id } = await params;
  const campaignId = parseIdParam(id);
  if (campaignId === null) notFound();
  return <PledgeSuccessScreen campaignId={campaignId} />;
}

/** "Pledge confirmed": the held amount, any unlocked stretch goal, details and next steps. */
export default function PledgeSuccessPage({ params }: PageProps<'/campaigns/[id]/pledge/success'>) {
  return (
    <Suspense fallback={SHELL}>
      <PledgeSuccessContent params={params} />
    </Suspense>
  );
}
