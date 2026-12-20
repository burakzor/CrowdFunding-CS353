import type { Metadata } from 'next';

import AccountTabs from '@/app/(member-layout)/_components/AccountTabs';
import PageTitle from '@/components/ui/PageTitle';

import AddressForm from './_components/AddressForm';
import BioForm from './_components/BioForm';
import ProfileForm from './_components/ProfileForm';
import TeamInvitationsPanel from './_components/TeamInvitationsPanel';
import { SAMPLE_ADDRESS, SAMPLE_BIO, SAMPLE_INVITATIONS, SAMPLE_PROFILE } from './_lib/sample-data';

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
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <ProfileForm initialProfile={SAMPLE_PROFILE} />
          <AddressForm initialAddress={SAMPLE_ADDRESS} />
        </div>
        <div className="flex flex-col gap-6">
          <TeamInvitationsPanel invitations={SAMPLE_INVITATIONS} />
          <BioForm initialBio={SAMPLE_BIO} />
        </div>
      </div>
    </main>
  );
}
