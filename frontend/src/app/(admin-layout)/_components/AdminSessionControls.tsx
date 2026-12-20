'use client';

import { useRouter } from 'next/navigation';

import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useLogout, useMe } from '@/hooks/useAuth';

import AdminMobileMenu from './AdminMobileMenu';

/** Displays live signed-in administrator name and real `POST /api/auth/logout` action. */
export default function AdminSessionControls() {
  const router = useRouter();
  const { data: me } = useMe();
  const logoutMutation = useLogout();

  const signedInAdmin = me?.accountType === 'ADMIN';
  const adminLabel = signedInAdmin ? `${me.fullName} · Administrator` : 'Not signed in';

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push(routes.login);
      },
    });
  }

  return (
    <div className="flex items-center gap-3">
      {signedInAdmin ? (
        <span className="hidden text-sm whitespace-nowrap text-ink-muted xl:inline">{adminLabel}</span>
      ) : null}
      <div className="hidden nav:block">
        {signedInAdmin ? (
          <Button
            variant="outline-dark"
            disabled={logoutMutation.isPending}
            onClick={handleLogout}
            className="whitespace-nowrap"
          >
            {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
          </Button>
        ) : (
          <ButtonLink href={routes.login} variant="outline-dark" className="whitespace-nowrap">
            Log in
          </ButtonLink>
        )}
      </div>
      <AdminMobileMenu adminLabel={adminLabel} signedIn={signedInAdmin} onLogout={handleLogout} />
    </div>
  );
}
