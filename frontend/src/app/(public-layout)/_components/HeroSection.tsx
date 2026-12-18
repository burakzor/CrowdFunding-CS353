import type { ReactNode } from 'react';

import Badge from '@/components/ui/Badge';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';

import { CREATORS_HREF } from '../_lib/constants';
import FeaturedCampaignCard from './FeaturedCampaignCard';

interface TrustPoint {
  label: string;
  icon: ReactNode;
}

const TRUST_POINTS: TrustPoint[] = [
  {
    label: 'Pledges are held, not charged',
    icon: (
      <>
        <rect x="4" y="10" width="16" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
  },
  {
    label: 'All-or-nothing funding',
    icon: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8 12l3 3 5-6" />
      </>
    ),
  },
  {
    label: 'Rewards tracked to delivery',
    icon: (
      <>
        <path d="M3 7h11v10H3zM14 10h4l3 3v4h-7" />
        <circle cx="7" cy="18" r="1.6" />
        <circle cx="17" cy="18" r="1.6" />
      </>
    ),
  },
];

/** Home hero: pitch, primary calls to action, trust points and the featured campaign. */
export default function HeroSection() {
  return (
    <section className="px-6 pt-18 pb-20">
      <div className="mx-auto grid max-w-page items-center gap-14 lg:grid-cols-2">
        <div className="flex flex-col gap-7">
          <Badge tone="success" size="md" dot className="gap-2 self-start px-3 py-1.5">
            Reward-based crowdfunding
          </Badge>
          <h1 className="m-0 font-display text-display leading-none font-bold tracking-display text-balance lg:text-5xl xl:text-7xl">
            Back the ideas you want to see exist.
          </h1>
          <p className="m-0 max-w-135 text-lg leading-relaxed text-pretty text-body">
            Pledge to a reward tier, follow the creators you trust, and only pay when a campaign reaches its goal.
            Everything else is released back to your wallet.
          </p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={routes.explore} size="xl" className="gap-2.5 font-semibold">
              <span>Explore campaigns</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </ButtonLink>
            <ButtonLink href={CREATORS_HREF} variant="secondary" size="xl" className="font-semibold">
              Start a campaign
            </ButtonLink>
          </div>
          <ul className="m-0 flex list-none flex-wrap gap-x-7 gap-y-3 p-0 pt-2">
            {TRUST_POINTS.map((point) => (
              <li key={point.label} className="flex items-center gap-2 text-sm text-body">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-primary">
                  {point.icon}
                </svg>
                <span>{point.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <FeaturedCampaignCard />
      </div>
    </section>
  );
}
