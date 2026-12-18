'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';

interface WalletLinkProps {
  /** Pre-formatted balance, e.g. `$1,130.00`. */
  balance: string;
  /** Whole-dollar balance shown on phones, e.g. `$1,130`. */
  shortBalance: string;
}

/** Wallet balance pill in the member header. Client-only to show the active state on the wallet page. */
export default function WalletLink({ balance, shortBalance }: WalletLinkProps) {
  const active = usePathname() === routes.wallet;

  return (
    <Link
      href={routes.wallet}
      aria-label={`Wallet balance ${balance}`}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex h-11 items-center gap-2 rounded-field border px-3 text-sm nav:px-3.5 font-semibold no-underline',
        active ? 'border-primary bg-primary-tint text-primary hover:text-primary' : 'border-line-strong text-ink hover:text-ink',
      )}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-primary">
        <path d="M3 7a2 2 0 0 1 2-2h13v4" />
        <rect x="3" y="7" width="18" height="13" rx="2" />
        <circle cx="16.5" cy="13.5" r="1.3" />
      </svg>
      <span translate="no" className="nav:hidden">
        {shortBalance}
      </span>
      <span translate="no" className="hidden nav:inline">
        {balance}
      </span>
    </Link>
  );
}
