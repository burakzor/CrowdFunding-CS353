import Link from 'next/link';

import LogoMark from '@/components/ui/LogoMark';
import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';

interface BrandLogoProps {
  /** `light` = white wordmark on the Ink brand panel; `dark` = Ink wordmark on the form column. */
  tone: 'light' | 'dark';
  className?: string;
}

/** "Seedline" wordmark linking home. */
export default function BrandLogo({ tone, className }: BrandLogoProps) {
  return (
    <Link
      href={routes.home}
      className={cn(
        'items-center gap-2.5 font-display text-xl font-bold no-underline',
        tone === 'light' ? 'text-surface hover:text-surface' : 'text-ink hover:text-ink',
        className,
      )}
    >
      {/* The design uses a 30px mark on the brand panel and a 28px one above the form on small screens. */}
      <LogoMark className={tone === 'dark' ? 'size-7' : undefined} />
      <span>Seedline</span>
    </Link>
  );
}
