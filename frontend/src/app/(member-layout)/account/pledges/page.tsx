import AccountTabs from '@/app/(member-layout)/_components/AccountTabs';
import MemberAccessGate from '@/app/(member-layout)/_components/MemberAccessGate';
import PageTitle from '@/components/ui/PageTitle';

import PledgesBrowser from './_components/PledgesBrowser';

/** My pledges: every backed campaign with its hold status, surveys, shipments and delivery reports. */
export default function MyPledgesPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-6 pt-9 pb-24">
      <PageTitle
        title="My pledges"
        description="Every campaign you backed — held, collected or released — with surveys and shipments."
      />
      <MemberAccessGate description="Members follow the campaigns they backed here.">
        <AccountTabs current="pledges" />
        <PledgesBrowser />
      </MemberAccessGate>
    </main>
  );
}
