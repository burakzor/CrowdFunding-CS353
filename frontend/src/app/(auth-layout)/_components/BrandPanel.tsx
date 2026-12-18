import type { ReactNode } from 'react';

import BrandLogo from './BrandLogo';

interface BrandPanelProps {
  /** The panel's middle and bottom blocks; they are spread top-to-bottom under the logo. */
  children: ReactNode;
}

/** Dark Ink marketing panel on the left of the auth pages. Hidden below the 900px `nav` breakpoint. */
export default function BrandPanel({ children }: BrandPanelProps) {
  return (
    <aside className="relative hidden flex-1 basis-120 flex-col justify-between gap-10 overflow-hidden bg-ink px-14 py-12 text-surface nav:flex">
      <BrandLogo tone="light" className="flex" />
      {children}
    </aside>
  );
}
