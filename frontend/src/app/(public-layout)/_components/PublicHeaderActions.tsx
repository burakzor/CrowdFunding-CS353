'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useLogout, useMe } from '@/hooks/useAuth';

import PublicMobileMenu from './PublicMobileMenu';

/**
 * Session-aware right-side actions for the public home header.
 * Keeps `PublicHeader` a Server Component while reflecting the active user session.
 */
export default function PublicHeaderActions() {
  const router = useRouter();
  const { data: me, isLoading } = useMe();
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
      <div className="flex items-center gap-2">
        <div aria-hidden="true" className="h-10 w-32 animate-pulse rounded-field bg-subtle" />
        <PublicMobileMenu />
      </div>
    );
  }

  if (me?.accountType === 'ADMIN') {
    return (
      <div className="flex items-center gap-2">
        <Link
          href={routes.explore}
          className="hidden rounded-field px-4 py-2.5 text-ui font-medium text-ink no-underline hover:bg-subtle hover:text-ink nav:inline-flex"
        >
          Go to Explore
        </Link>
        <ButtonLink href={routes.adminReview} className="px-4 text-sm nav:px-4.5 nav:text-ui">
          Admin panel
        </ButtonLink>
        <Button
          variant="secondary"
          size="md"
          disabled={logoutMutation.isPending}
          onClick={handleLogout}
          className="hidden nav:inline-flex"
        >
          {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
        </Button>
        <PublicMobileMenu />
      </div>
    );
  }

  if (me) {
    return (
      <div className="flex items-center gap-2">
        <Link
          href={routes.profile}
          className="hidden rounded-field px-4 py-2.5 text-ui font-medium text-ink no-underline hover:bg-subtle hover:text-ink nav:inline-flex"
        >
          Profile
        </Link>
        <ButtonLink href={routes.explore} className="px-4 text-sm nav:px-4.5 nav:text-ui">
          Go to Explore
        </ButtonLink>
        <Button
          variant="secondary"
          size="md"
          disabled={logoutMutation.isPending}
          onClick={handleLogout}
          className="hidden nav:inline-flex"
        >
          {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
        </Button>
        <PublicMobileMenu />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href={routes.login}
        className="hidden rounded-field px-4 py-2.5 text-ui font-medium text-ink no-underline hover:bg-subtle hover:text-ink nav:inline-flex"
      >
        Log in
      </Link>
      <ButtonLink href={routes.register} className="px-4.5 text-ui">
        Sign up
      </ButtonLink>
      <PublicMobileMenu />
    </div>
  );
}
