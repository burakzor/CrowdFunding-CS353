'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { cn } from '@/lib/cn';
import { formatCurrency, formatCurrencyCents } from '@/lib/format';

import { useWallet } from '../_lib/hooks/useWallet';

/** Placeholder while the balance loads or when nobody is signed in. */
const NO_BALANCE = '—';

/**
 * Wallet balance pill in the member header (GET /api/wallet, shared with the wallet page's cache).
 * Client-only for the query and to show the active state on the wallet page.
 */
export default function WalletLink() {
  const active = usePathname() === routes.wallet;
  const { data: me } = useMe();
  const isMember = me?.accountType === 'MEMBER';
  const { data: wallet } = useWallet({ enabled: isMember });

  // Signed out (`me` is null, not just loading) or an administrator: members only.
  if (me !== undefined && !isMember) return null;
  const balance = wallet ? formatCurrencyCents(wallet.balance) : NO_BALANCE;
  const shortBalance = wallet ? formatCurrency(wallet.balance) : NO_BALANCE;

  return (
    <Link
      href={routes.wallet}
      aria-label={wallet ? `Wallet balance ${balance}` : 'Wallet'}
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
