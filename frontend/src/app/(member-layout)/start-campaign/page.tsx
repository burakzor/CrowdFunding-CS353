import type { Metadata } from 'next';

import CampaignDraftEditor from './_components/CampaignDraftEditor';
import RewardTiersSection from './_components/RewardTiersSection';
import TeamSection from './_components/TeamSection';

export const metadata: Metadata = {
  title: 'Start a campaign',
};

export default function StartCampaignPage() {
  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-6 px-6 pt-9 pb-24">
      <CampaignDraftEditor rewardTiers={<RewardTiersSection />} team={<TeamSection />} />
    </main>
  );
}
