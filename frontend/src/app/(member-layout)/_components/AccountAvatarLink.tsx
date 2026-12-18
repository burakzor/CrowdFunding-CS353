'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';

interface AccountAvatarLinkProps {
  name: string;
  initials: string;
}

const ACCOUNT_PATHS: string[] = [routes.myPledges, routes.myCampaigns];

/** Account avatar in the member header; Evergreen while an account page (pledges, campaigns) is open. */
export default function AccountAvatarLink({ name, initials }: AccountAvatarLinkProps) {
  const active = ACCOUNT_PATHS.includes(usePathname());

  return (
    <Link
      href={routes.myPledges}
      aria-label={`Account: ${name}`}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'hidden size-11 items-center justify-center rounded-full text-sm font-semibold text-surface no-underline hover:text-surface nav:flex',
        active ? 'bg-primary' : 'bg-ink',
      )}
    >
      {initials}
    </Link>
  );
}
