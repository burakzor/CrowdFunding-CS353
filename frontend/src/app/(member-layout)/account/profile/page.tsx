import type { Metadata } from 'next';

import AccountTabs from '@/app/(member-layout)/_components/AccountTabs';
import PageTitle from '@/components/ui/PageTitle';

import AccountProfilePanels from './_components/AccountProfilePanels';
import TeamInvitationsPanel from './_components/TeamInvitationsPanel';
import { SAMPLE_INVITATIONS } from './_lib/sample-data';

export const metadata: Metadata = {
  title: 'Profile & invitations',
};

/** Member profile, default backer shipping address, creator bio and team invitations. */
export default function AccountProfilePage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-6 pt-9 pb-24">
      <PageTitle
        title="Profile & invitations"
        description="Update your contact details, default shipping address, creator bio and pending campaign team invitations."
      />
      <AccountTabs current="profile" />
      <AccountProfilePanels invitationsPanel={<TeamInvitationsPanel invitations={SAMPLE_INVITATIONS} />} />
    </main>
  );
}
