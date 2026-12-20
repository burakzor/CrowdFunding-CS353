import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import PledgeScreen from './_components/PledgeScreen';
import { parseIdParam } from './_lib/utils';

interface PledgeContentProps {
  params: Promise<{ id: string }>;
}

const SHELL = <main className="mx-auto flex w-full max-w-content flex-1 px-4 pt-9 pb-24 md:px-6" />;

async function PledgeContent({ params }: PledgeContentProps) {
  const { id } = await params;
  const campaignId = parseIdParam(id);
  if (campaignId === null) notFound();

  // The tier (`?tier=`) and referrer (`?ref=`) are read on the client, inside this boundary.
  return (
    <Suspense fallback={SHELL}>
      <PledgeScreen campaignId={campaignId} />
    </Suspense>
  );
}

/** Step 2 of the pledge flow: shipping region, amount, the server's pledge checks and confirmation. */
export default function PledgePage({ params }: PageProps<'/campaigns/[id]/pledge'>) {
  return (
    <Suspense fallback={SHELL}>
      <PledgeContent params={params} />
    </Suspense>
  );
}
