import Link from 'next/link';

import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';

interface CampaignSectionTabsProps {
  campaignId: number;
  /** `campaign` = full-width bar on the detail page; `qa` = underlined row on the Q&A page. */
  current: 'campaign' | 'qa';
  /** Number of comments and replies, shown next to the Q&A tab on the Q&A page. */
  commentCount?: number;
  /** Render the Stretch goals tab only when the campaign has stretch goals. */
  hasStretchGoals?: boolean;
  /** Render the Team tab only when the campaign has team members. */
  hasTeam?: boolean;
}

interface SectionTab {
  id: string;
  label: string;
  /** Anchor on the detail page; empty for the top of the page. */
  anchor: string;
}

const SECTIONS: SectionTab[] = [
  { id: 'campaign', label: 'Campaign', anchor: '#about' },
  { id: 'rewards', label: 'Rewards', anchor: '#rewards' },
  { id: 'stretch', label: 'Stretch goals', anchor: '#stretch' },
  { id: 'team', label: 'Team', anchor: '#team' },
];

function sectionHref(campaignId: number, current: CampaignSectionTabsProps['current'], tab: SectionTab) {
  if (current === 'campaign') return tab.anchor;
  return tab.id === 'campaign' ? routes.campaign(campaignId) : `${routes.campaign(campaignId)}${tab.anchor}`;
}

/** Campaign / Rewards / Stretch goals / Team / Q&A navigation shared by the detail and Q&A pages. */
export default function CampaignSectionTabs({
  campaignId,
  current,
  commentCount,
  hasStretchGoals = true,
  hasTeam = true,
}: CampaignSectionTabsProps) {
  const onDetail = current === 'campaign';
  const tabClass = onDetail
    ? 'flex-none border-b-2 px-2.5 py-3.5 text-sm whitespace-nowrap no-underline md:px-3 md:py-4.5 md:text-ui'
    : 'flex-none border-b-2 px-1 py-3 text-ui whitespace-nowrap no-underline';
  const activeClass = 'border-primary font-semibold text-ink hover:text-ink';
  const idleClass = 'border-transparent font-medium text-slate hover:text-primary';

  const visibleSections = SECTIONS.filter((tab) => {
    if (tab.id === 'stretch') return hasStretchGoals;
    if (tab.id === 'team') return hasTeam;
    return true;
  });

  const links = (
    <>
      {visibleSections.map((tab) => {
        const active = onDetail && tab.id === 'campaign';
        return (
          <Link
            key={tab.id}
            href={sectionHref(campaignId, current, tab)}
            aria-current={active ? 'true' : undefined}
            className={cn(tabClass, active ? activeClass : idleClass)}
          >
            {tab.label}
          </Link>
        );
      })}
      <Link
        href={routes.campaignComments(campaignId)}
        aria-current={onDetail ? undefined : 'page'}
        className={cn(tabClass, onDetail ? idleClass : activeClass)}
      >
        <span>Q&amp;A</span>
        {commentCount !== undefined ? (
          <span className="ml-1 font-medium text-slate">{String(commentCount)}</span>
        ) : null}
      </Link>
    </>
  );

  if (onDetail) {
    return (
      <nav aria-label="Campaign sections" className="sticky top-0 z-10 border-y border-line bg-surface">
        <div className="mx-auto flex max-w-page gap-1 overflow-x-auto px-3 md:gap-2 md:px-6">{links}</div>
      </nav>
    );
  }

  return (
    <nav aria-label="Campaign sections" className="flex gap-6 overflow-x-auto border-b border-line">
      {links}
    </nav>
  );
}
