import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getSampleCampaignDetail } from '@/app/(member-layout)/campaigns/_lib/sample-data';
import { routes } from '@/constants/routes';

import PledgeForm from './_components/PledgeForm';
import PledgeFormFromUrl from './_components/PledgeFormFromUrl';
import PledgeHeading from './_components/PledgeHeading';
import PledgeMobileHeader from './_components/PledgeMobileHeader';
import { shortTitle } from './_lib/utils';

interface PledgeContentProps {
  params: Promise<{ id: string }>;
}

async function PledgeContent({ params }: PledgeContentProps) {
  const { id } = await params;
  const detail = getSampleCampaignDetail(id);
  if (!detail) notFound();

  const campaignHref = routes.campaign(detail.summary.id);

  return (
    <>
      <PledgeMobileHeader campaignName={shortTitle(detail.summary.title)} campaignHref={campaignHref} />
      <main className="mx-auto flex w-full max-w-content flex-col gap-7 px-4 pt-4 pb-40 md:px-6 md:pt-9 md:pb-24">
        <PledgeHeading campaignTitle={detail.summary.title} campaignHref={campaignHref} />
        {/* The shell shows the default tier; the URL's `?tier=` replaces it on the client. */}
        <Suspense fallback={<PledgeForm detail={detail} tierId={null} />}>
          <PledgeFormFromUrl detail={detail} />
        </Suspense>
      </main>
    </>
  );
}

/** Step 2 of the pledge flow: shipping region, amount and the pledge summary. */
export default function PledgePage({ params }: PageProps<'/campaigns/[id]/pledge'>) {
  return (
    <Suspense fallback={<main className="mx-auto flex w-full max-w-content flex-1 px-4 pt-9 pb-24 md:px-6" />}>
      <PledgeContent params={params} />
    </Suspense>
  );
}
