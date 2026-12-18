import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getSampleCampaignDetail, sampleCampaignSlugs } from '@/app/(member-layout)/campaigns/_lib/sample-data';
import { routes } from '@/constants/routes';

import PledgeForm from './_components/PledgeForm';
import PledgeFormFromUrl from './_components/PledgeFormFromUrl';
import PledgeHeading from './_components/PledgeHeading';
import PledgeMobileHeader from './_components/PledgeMobileHeader';
import { shortTitle } from './_lib/utils';

export function generateStaticParams() {
  return sampleCampaignSlugs();
}

/** Step 2 of the pledge flow: shipping region, amount and the pledge summary. */
export default async function PledgePage({ params }: PageProps<'/campaigns/[slug]/pledge'>) {
  const { slug } = await params;
  const detail = getSampleCampaignDetail(slug);
  if (!detail) notFound();

  const campaignHref = routes.campaign(slug);

  return (
    <>
      <PledgeMobileHeader campaignName={shortTitle(detail.summary.title)} campaignHref={campaignHref} />
      <main className="mx-auto flex w-full max-w-content flex-col gap-7 px-4 pt-4 pb-40 md:px-6 md:pt-9 md:pb-24">
        <PledgeHeading campaignTitle={detail.summary.title} campaignHref={campaignHref} />
        {/* The prerendered shell shows the default tier; the URL's `?tier=` replaces it on the client. */}
        <Suspense fallback={<PledgeForm detail={detail} tierId={null} />}>
          <PledgeFormFromUrl detail={detail} />
        </Suspense>
      </main>
    </>
  );
}
