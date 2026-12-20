import type { Metadata } from 'next';

import AdminAccessGate from '@/app/(admin-layout)/_components/AdminAccessGate';
import PageTitle from '@/components/ui/PageTitle';

import DeliveryRecordTable from './_components/DeliveryRecordTable';
import ReportsBoard from './_components/ReportsBoard';

const GATE_TEXT = 'Sign in on the Administrator tab to review delivery reports and creator delivery records.';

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
      <AdminAccessGate description={GATE_TEXT}>
        <ReportsBoard />
        <DeliveryRecordTable />
      </AdminAccessGate>
    </main>
  );
}
