import type { Metadata } from 'next';

import AdminAccessGate from '@/app/(admin-layout)/_components/AdminAccessGate';
import PageTitle from '@/components/ui/PageTitle';

import AnalyticsBoard from './_components/AnalyticsBoard';
import OverviewMetrics from './_components/OverviewMetrics';

const GATE_TEXT = 'Sign in on the Administrator tab to see platform analytics.';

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
      <AdminAccessGate description={GATE_TEXT}>
        <OverviewMetrics />
        <AnalyticsBoard />
      </AdminAccessGate>
    </main>
  );
}
