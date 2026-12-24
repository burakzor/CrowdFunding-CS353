'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';

interface AdminAccessGateProps {
  /** What the page lets an administrator do, shown to everyone else. */
  description: string;
  children: ReactNode;
}

/**
 * Renders its children only for an administrator session. Signed-out visitors and members see
 * "Administrator access required" instead, and the children (and their admin API queries) never mount.
 */
export default function AdminAccessGate({ description, children }: AdminAccessGateProps) {
  const pathname = usePathname();
  const { data: me, isLoading } = useMe();
  const loginHref = pathname ? routes.loginWithReturn(pathname) : routes.login;

  if (isLoading) {
    return (
      <Card key="checking" className="py-10 text-center text-sm text-slate">
        Checking administrator session…
      </Card>
    );
  }

  if (me?.accountType !== 'ADMIN') {
    return (
      <Card key="denied" className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 font-display text-xl font-bold">Administrator access required</h2>
          <p className="m-0 text-sm text-slate">{description}</p>
        </div>
        <ButtonLink href={loginHref} variant="dark">
          Go to administrator login
        </ButtonLink>
      </Card>
    );
  }

  return children;
}
