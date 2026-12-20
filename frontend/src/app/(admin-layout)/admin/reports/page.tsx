import type { Metadata } from 'next';

import PageTitle from '@/components/ui/PageTitle';

import DeliveryRecordTable from './_components/DeliveryRecordTable';
import ReportsBoard from './_components/ReportsBoard';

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
      <ReportsBoard />
      <DeliveryRecordTable />
    </main>
  );
}
