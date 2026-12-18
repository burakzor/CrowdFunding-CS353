import type { ReactNode } from 'react';

import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';

import { CREATORS_ID } from '../_lib/constants';

interface CreatorFeature {
  title: string;
  body: string;
  icon: ReactNode;
}

const FEATURES: CreatorFeature[] = [
  {
    title: 'Team roles',
    body: 'Owner, managers and designers — only owners and managers edit reward tiers.',
    icon: (
      <>
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.2 2.5 3.5 5.2" />
      </>
    ),
  },
  {
    title: 'Reward tiers & stretch goals',
    body: 'Physical and digital items, quantity limits and shipping cost per region.',
    icon: <path d="M20 12v8H4v-8M2 7h20v5H2zM12 22V7M12 7c-1.5-3-5-4-5-1.5S10 7 12 7ZM12 7c1.5-3 5-4 5-1.5S14 7 12 7Z" />,
  },
  {
    title: 'Surveys & shipments',
    body: 'Collect backer details per tier and track every shipment after funding.',
    icon: <path d="M9 5h10M9 12h10M9 19h10M4 5l1 1 2-2M4 12l1 1 2-2M4 19l1 1 2-2" />,
  },
];

/** Dark call-to-action band for creators, with the campaign-building features. */
export default function CreatorsSection() {
  return (
    <section id={CREATORS_ID} className="scroll-mt-4 p-6">
      <div className="mx-auto my-16 grid max-w-page items-center gap-10 rounded-3xl bg-ink p-8 text-surface md:p-12 lg:grid-cols-2 xl:p-16">
        <div className="flex flex-col gap-5">
          <h2 className="m-0 font-display text-3xl leading-tight font-bold tracking-tight lg:text-4xl xl:text-display">
            Have a project? Build the campaign with your team.
          </h2>
          <p className="m-0 text-body-lg leading-relaxed text-ink-muted">
            Invite collaborators with roles, design reward tiers and stretch goals, and submit for review. Once approved,
            your campaign goes live.
          </p>
          <ButtonLink href={routes.register} variant="highlight" size="xl" className="self-start">
            Start a campaign
          </ButtonLink>
        </div>
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
          {FEATURES.map((feature) => (
            <li
              key={feature.title}
              className="flex items-start gap-3.5 rounded-tile border border-surface/12 bg-surface/6 px-5 py-4.5"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-amber">
                {feature.icon}
              </svg>
              <div className="flex flex-col gap-1">
                <strong className="text-base">{feature.title}</strong>
                <span className="text-sm leading-normal text-ink-muted">{feature.body}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
