'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';

interface MemberAccessGateProps {
  /** What the page lets a member do, shown to signed-out visitors and administrators. */
  description: string;
  /** Lets signed-out visitors through, for pages that show their own log-in action (the pledge form). */
  allowSignedOut?: boolean;
  children: ReactNode;
}

/**
 * Renders its children only for a member session. The backend answers 403 to administrators on every
 * member endpoint, so their queries never mount. Signed-out visitors see a log-in card instead.
 */
export default function MemberAccessGate({ description, allowSignedOut = false, children }: MemberAccessGateProps) {
  const pathname = usePathname();
  const { data: me, isPending, isError, error, refetch } = useMe();

  if (isPending) {
    return (
      <Card key="checking" aria-busy="true" className="py-10 text-center text-sm text-slate">
        Checking your session…
      </Card>
    );
  }
  if (isError && me === undefined) {
    return <QueryErrorMessage key="error" error={error} subject="your account" onRetry={() => void refetch()} />;
  }
  if (me?.accountType === 'MEMBER' || (!me && allowSignedOut)) return children;

  const isAdmin = me?.accountType === 'ADMIN';
  return (
    <Card key="denied" className="flex flex-col items-start gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-xl font-bold">{isAdmin ? 'Member account required' : 'Log in to continue'}</h2>
        <p className="m-0 text-sm text-slate">{description}</p>
        {isAdmin ? <p className="m-0 text-sm text-slate">You’re signed in as an administrator.</p> : null}
      </div>
      {isAdmin ? (
        <ButtonLink key="admin" href={routes.adminReview} variant="dark">
          Go to the admin panel
        </ButtonLink>
      ) : (
        <ButtonLink key="login" href={routes.loginWithReturn(pathname)}>
          Log in
        </ButtonLink>
      )}
    </Card>
  );
}
