'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

import CampaignCard from '@/components/features/CampaignCard';
import { routes } from '@/constants/routes';
import { exploreCampaigns } from '@/lib/campaigns/api';
import { toCampaignSummary } from '@/lib/campaigns/mappers';
import { queryKeys } from '@/lib/http/query-keys';

const ENDING_SOON_COUNT = 4;

/** "Ending soon": live campaigns closest to their deadline (`GET /api/campaigns?sort=ENDING_SOON`). */
export default function EndingSoonSection() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.campaigns.explore({ sort: 'ENDING_SOON', page: 0, size: ENDING_SOON_COUNT }),
    queryFn: () => exploreCampaigns({ sort: 'ENDING_SOON', page: 0, size: ENDING_SOON_COUNT }),
  });

  const campaigns = (data?.items ?? []).map(toCampaignSummary);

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
        {isLoading ? (
          <p key="loading" className="m-0 text-sm text-slate">
            Loading live campaigns…
          </p>
        ) : campaigns.length === 0 ? (
          <p key="empty" className="m-0 text-sm text-slate">
            No live campaigns at the moment.
          </p>
        ) : (
          <ul key="list" className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 xl:grid-cols-4">
            {campaigns.map((campaign) => (
              <li key={campaign.id} className="flex flex-col">
                <CampaignCard campaign={campaign} variant="compact" />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
