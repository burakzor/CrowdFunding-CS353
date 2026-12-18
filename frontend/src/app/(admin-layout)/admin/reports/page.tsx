import type { Metadata } from 'next';

import PageTitle from '@/components/ui/PageTitle';

import DeliveryRecordTable from './_components/DeliveryRecordTable';
import ReportsBoard from './_components/ReportsBoard';
import { DEFAULT_SELECTED_REPORT, SAMPLE_DELIVERY_RECORDS, SAMPLE_REPORTS } from './_lib/sample-data';

export const metadata: Metadata = {
  title: 'Delivery reports',
};

export default function DeliveryReportsPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-6 pt-9 pb-24">
      <PageTitle
        title="Delivery reports"
        description="Backers report rewards that never arrived. Review the shipment, then resolve or reject the report with a note."
      />
      <ReportsBoard reports={SAMPLE_REPORTS} defaultSelectedId={DEFAULT_SELECTED_REPORT} />
      <DeliveryRecordTable records={SAMPLE_DELIVERY_RECORDS} />
    </main>
  );
}
