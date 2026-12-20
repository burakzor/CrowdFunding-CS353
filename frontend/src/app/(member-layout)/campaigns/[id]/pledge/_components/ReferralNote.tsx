import Avatar from '@/components/ui/Avatar';

import type { Referrer } from '../_lib/types';

interface ReferralNoteProps {
  referrer: Referrer;
  campaignName: string;
}

/** Amber note shown when the viewer arrived through another member's referral link. */
export default function ReferralNote({ referrer, campaignName }: ReferralNoteProps) {
  return (
    <section className="flex items-center gap-3 rounded-tile border border-amber-border bg-amber-tint p-3.5 md:gap-3.5 md:rounded-2xl md:px-5 md:py-4.5">
      <Avatar initials={referrer.initials} tone="ink" size="lg" />
      <p className="m-0 text-meta leading-normal text-amber-ink md:hidden">
        <span>Referred by </span>
        <strong>{referrer.name}</strong>
        <span>{` — they earn credit if ${campaignName} is funded.`}</span>
      </p>
      <p className="m-0 hidden text-sm leading-normal text-amber-ink md:block">
        <span>You arrived through </span>
        <strong>{`${referrer.name}’s`}</strong>
        <span>{` referral link. This pledge records them as the referrer — they earn credit if ${campaignName} is funded.`}</span>
      </p>
    </section>
  );
}
