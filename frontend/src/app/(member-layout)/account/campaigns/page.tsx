import type { Metadata } from 'next';

import ButtonLink from '@/components/ui/ButtonLink';
import PageTitle from '@/components/ui/PageTitle';
import { routes } from '@/constants/routes';

import AccountTabs from '../../_components/AccountTabs';
import CampaignDashboard from './_components/CampaignDashboard';
import FundedCampaignPanels from './_components/FundedCampaignPanels';
import { DEFAULT_SELECTED_CAMPAIGN, SAMPLE_CREATOR_CAMPAIGNS } from './_lib/sample-data';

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
      <AccountTabs current="campaigns" />
      <CampaignDashboard
        campaigns={SAMPLE_CREATOR_CAMPAIGNS}
        defaultSelectedId={DEFAULT_SELECTED_CAMPAIGN}
        fundedPanels={<FundedCampaignPanels />}
      />
    </main>
  );
}
