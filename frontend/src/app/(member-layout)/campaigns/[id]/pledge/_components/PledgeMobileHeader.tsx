import Link from 'next/link';

import { cn } from '@/lib/cn';

import { CURRENT_STEP_INDEX, PLEDGE_STEPS } from '../_lib/constants';

interface PledgeMobileHeaderProps {
  campaignName: string;
  campaignHref: string;
}

const STEP_TEXT = `Step ${CURRENT_STEP_INDEX + 1} of ${PLEDGE_STEPS.length} · ${PLEDGE_STEPS[CURRENT_STEP_INDEX]}`;

/**
 * Phone and tablet pledge bar, shown while the site header is hidden (below `nav`): back arrow, title,
 * step and a three-segment progress bar. The page's <h1> is in PledgeHeading.
 */
export default function PledgeMobileHeader({ campaignName, campaignHref }: PledgeMobileHeaderProps) {
  return (
    <div className="flex flex-col gap-2.5 border-b border-line bg-surface px-2 pt-2 pb-3.5 nav:hidden">
      <div className="flex items-center gap-1">
        <Link
          href={campaignHref}
          aria-label="Back to campaign"
          className="flex size-11 items-center justify-center rounded-field text-ink hover:text-ink"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </Link>
        <div className="flex flex-col">
          <span className="text-base font-bold">{`Back ${campaignName}`}</span>
          <span className="text-xs text-slate">{STEP_TEXT}</span>
        </div>
      </div>
      <div aria-hidden="true" className="grid grid-cols-3 gap-1 px-2">
        {PLEDGE_STEPS.map((step, index) => (
          <span key={step} className={cn('h-1 rounded-full', index <= CURRENT_STEP_INDEX ? 'bg-primary' : 'bg-line')} />
        ))}
      </div>
    </div>
  );
}
