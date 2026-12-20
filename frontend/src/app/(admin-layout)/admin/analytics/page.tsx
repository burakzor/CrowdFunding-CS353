import type { Metadata } from 'next';

import PageTitle from '@/components/ui/PageTitle';

import AnalyticsBoard from './_components/AnalyticsBoard';
import OverviewMetrics from './_components/OverviewMetrics';
import {
  SAMPLE_CATEGORY_STATS,
  SAMPLE_PLATFORM_OVERVIEW,
  SAMPLE_TOP_CREATORS,
  SAMPLE_TOP_REFERRERS,
} from './_lib/sample-data';

export const metadata: Metadata = {
  title: 'Platform analytics',
};

/** Administrator platform reports: overview KPIs, category stats, top creators and top referrers. */
export default function AdminAnalyticsPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-6 pt-9 pb-24">
      <PageTitle
        title="Platform analytics"
        description="Track platform-wide success rates, pledging trends by category, top creators and referral credits."
      />
      <OverviewMetrics overview={SAMPLE_PLATFORM_OVERVIEW} />
      <AnalyticsBoard
        categories={SAMPLE_CATEGORY_STATS}
        topCreators={SAMPLE_TOP_CREATORS}
        topReferrers={SAMPLE_TOP_REFERRERS}
      />
    </main>
  );
}
