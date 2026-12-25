import type { Metadata } from 'next';

import ButtonLink from '@/components/ui/ButtonLink';
import PageTitle from '@/components/ui/PageTitle';
import { routes } from '@/constants/routes';

import AccountTabs from '../../_components/AccountTabs';
import MemberAccessGate from '../../_components/MemberAccessGate';
import CampaignDashboard from './_components/CampaignDashboard';
import ReferralCreditCard from './_components/ReferralCreditCard';

export const metadata: Metadata = {
  title: 'My campaigns',
};

export default function MyCampaignsPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-6 pt-9 pb-24">
      <PageTitle
        title="My campaigns"
        description="Campaigns you created, their review status, payouts, surveys and shipments."
        action={<ButtonLink href={routes.startCampaign}>Start a new campaign</ButtonLink>}
      />
      <MemberAccessGate description="Members manage the campaigns they created or work on here.">
        <AccountTabs current="campaigns" />
        <CampaignDashboard />
        <ReferralCreditCard />
      </MemberAccessGate>
    </main>
  );
}
