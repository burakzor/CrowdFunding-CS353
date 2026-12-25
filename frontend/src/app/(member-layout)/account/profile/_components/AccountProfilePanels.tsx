'use client';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useLogout, useMe } from '@/hooks/useAuth';

import AddressForm from './AddressForm';
import BioForm from './BioForm';
import ProfileForm from './ProfileForm';

interface AccountProfilePanelsProps {
  /** Group B's TeamInvitationsPanel passed from the Server Component page. */
  invitationsPanel: ReactNode;
}

/** Loads the signed-in member via `useMe()` and hydrates profile, address, and bio forms. */
export default function AccountProfilePanels({ invitationsPanel }: AccountProfilePanelsProps) {
  const router = useRouter();
  const { data: me, isLoading, isError } = useMe();
  const logoutMutation = useLogout();

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push(routes.login);
      },
    });
  }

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

  if (me.accountType === 'ADMIN') {
    return (
      <Card className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 font-display text-xl font-bold">Administrator account</h2>
          <p className="m-0 text-sm text-slate">
            Administrator accounts do not have a member profile, shipping address, or creator bio.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href={routes.adminReview} size="md">
            Go to Admin panel
          </ButtonLink>
          <Button
            variant="secondary"
            size="md"
            disabled={logoutMutation.isPending}
            onClick={handleLogout}
          >
            {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
          </Button>
        </div>
        {logoutMutation.isError ? (
          <p role="alert" className="m-0 text-sm text-danger">
            Could not log out. Please try again.
          </p>
        ) : null}
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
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

      <Card as="section" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <h2 className="m-0 font-display text-lg font-bold">Session</h2>
          <p className="m-0 text-sm text-slate">{`Signed in as @${me.userName}.`}</p>
          {logoutMutation.isError ? (
            <p role="alert" className="m-0 pt-1 text-sm text-danger">
              Could not log out. Please try again.
            </p>
          ) : null}
        </div>
        <Button
          variant="danger"
          size="md"
          disabled={logoutMutation.isPending}
          onClick={handleLogout}
        >
          {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
        </Button>
      </Card>
    </div>
  );
}
