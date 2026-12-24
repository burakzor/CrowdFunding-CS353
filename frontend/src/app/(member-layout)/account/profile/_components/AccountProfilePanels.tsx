'use client';

import type { ReactNode } from 'react';

import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';

import AddressForm from './AddressForm';
import BioForm from './BioForm';
import ProfileForm from './ProfileForm';

interface AccountProfilePanelsProps {
  /** Group B's TeamInvitationsPanel passed from the Server Component page. */
  invitationsPanel: ReactNode;
}

/** Loads the signed-in member via `useMe()` and hydrates profile, address, and bio forms. */
export default function AccountProfilePanels({ invitationsPanel }: AccountProfilePanelsProps) {
  const { data: me, isLoading, isError } = useMe();

  if (isLoading) {
    return (
      <Card className="py-10 text-center text-sm text-slate">
        Loading your profile…
      </Card>
    );
  }

  if (isError) {
    return (
      <Card className="py-8 text-center text-sm text-danger">
        Could not load your profile. Please refresh the page.
      </Card>
    );
  }

  if (!me) {
    return (
      <Card className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 font-display text-xl font-bold">Sign in to manage your profile</h2>
          <p className="m-0 text-sm text-slate">
            Log in with your member account to edit your details, default shipping address, and creator bio.
          </p>
        </div>
        <ButtonLink href={routes.loginWithReturn(routes.profile)} size="md">
          Log in
        </ButtonLink>
      </Card>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-6">
        <ProfileForm
          key={`profile-${me.userId}`}
          initialProfile={{
            fullName: me.fullName,
            userName: me.userName,
            email: me.email,
            phoneNumber: me.phoneNumber ?? '',
          }}
        />
        {me.isBacker ? (
          <AddressForm
            key={`address-${me.userId}`}
            initialAddress={{
              street: me.address?.street ?? '',
              city: me.address?.city ?? '',
              postalCode: me.address?.postalCode ?? '',
              country: me.address?.country ?? '',
            }}
          />
        ) : null}
      </div>
      <div className="flex flex-col gap-6">
        {invitationsPanel}
        <BioForm key={`bio-${me.userId}-${me.isCreator}`} initialBio={me.bio ?? ''} isCreator={me.isCreator} />
      </div>
    </div>
  );
}
