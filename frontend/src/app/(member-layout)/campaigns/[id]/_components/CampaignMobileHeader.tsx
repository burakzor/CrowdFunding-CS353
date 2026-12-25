import Link from 'next/link';

import { routes } from '@/constants/routes';

import ShareButton from './ShareButton';

interface CampaignMobileHeaderProps {
  campaignTitle: string;
}

/** Phone-only bar replacing the site header (MobileCampaign design): back to Explore, "Campaign", share. */
export default function CampaignMobileHeader({ campaignTitle }: CampaignMobileHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-line bg-surface p-2 nav:hidden">
      <Link
        href={routes.explore}
        aria-label="Back to Explore"
        className="flex size-11 items-center justify-center rounded-field text-ink hover:text-ink"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
      </Link>
      <span className="text-base font-semibold">Campaign</span>
      <ShareButton title={campaignTitle} />
    </div>
  );
}
