import Link from 'next/link';

import CampaignCard from '@/components/features/CampaignCard';
import { routes } from '@/constants/routes';
import { SAMPLE_CAMPAIGNS } from '@/lib/sample-data/campaigns';

import { getEndingSoon } from '../_lib/utils';

const ENDING_SOON_COUNT = 4;

/** "Ending soon": the live campaigns closest to their deadline. */
export default function EndingSoonSection() {
  const campaigns = getEndingSoon(SAMPLE_CAMPAIGNS, ENDING_SOON_COUNT);

  return (
    <section className="px-6 pb-22">
      <div className="mx-auto flex max-w-page flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h2 className="m-0 font-display text-title font-bold tracking-tight">Ending soon</h2>
            <p className="m-0 text-ui text-slate">Last chance to back these before their deadlines.</p>
          </div>
          <Link href={routes.explore} className="text-ui font-semibold no-underline">
            See all campaigns →
          </Link>
        </div>
        <ul className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 xl:grid-cols-4">
          {campaigns.map((campaign) => (
            <li key={campaign.slug} className="flex flex-col">
              <CampaignCard campaign={campaign} variant="compact" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
