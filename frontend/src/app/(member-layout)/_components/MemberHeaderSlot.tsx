'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import { OWN_PHONE_CHROME } from './nav-items';

interface MemberHeaderSlotProps {
  children: ReactNode;
}

/**
 * Hides the member header below the `nav` (900px) breakpoint for pages that draw their own
 * back-button header (campaign detail and pledge). Client-only because it reads the current path.
 */
export default function MemberHeaderSlot({ children }: MemberHeaderSlotProps) {
  const pathname = usePathname();
  return <div className={OWN_PHONE_CHROME.test(pathname) ? 'hidden nav:block' : 'block'}>{children}</div>;
}
