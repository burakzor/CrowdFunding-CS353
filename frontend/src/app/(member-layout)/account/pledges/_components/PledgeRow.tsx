import type { Pledge } from '@/app/(member-layout)/_lib/schemas';
import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/cn';
import { formatCurrencyCents } from '@/lib/format';
import type { Tone } from '@/lib/sample-data/types';
import { toneForId } from '@/lib/tone';

import { STATUS_TAG } from '../_lib/constants';
import { pledgeMeta } from '../_lib/utils';

interface PledgeRowProps {
  pledge: Pledge;
  selected: boolean;
  onSelect: () => void;
}

const THUMB: Record<Tone, string> = {
  sage: 'bg-tone-sage',
  blue: 'bg-tone-blue',
  sand: 'bg-tone-sand',
  rose: 'bg-tone-rose',
  olive: 'bg-tone-olive',
  lilac: 'bg-tone-lilac',
  peach: 'bg-tone-peach',
  sky: 'bg-tone-sky',
  moss: 'bg-tone-moss',
  wheat: 'bg-tone-wheat',
};

/** One pledge in the list: thumbnail, title, meta, amount and status tag. */
export default function PledgeRow({ pledge, selected, onSelect }: PledgeRowProps) {
  const tag = STATUS_TAG[pledge.status];
  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        className={cn(
          'flex w-full cursor-pointer items-center gap-3.5 border-0 px-5 py-4 text-left text-ink',
          selected ? 'bg-primary-wash' : 'bg-surface hover:bg-mist',
        )}
      >
        <span aria-hidden="true" className={cn('h-11 w-13 flex-none rounded-field', THUMB[toneForId(pledge.campaignId)])} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <strong className="text-ui">{pledge.campaignTitle}</strong>
          <span className="text-meta text-slate">{pledgeMeta(pledge)}</span>
        </span>
        <span className="flex flex-col items-end gap-1">
          <strong className="text-ui" translate="no">
            {formatCurrencyCents(pledge.amount)}
          </strong>
          <Badge tone={tag.tone}>{tag.label}</Badge>
        </span>
      </button>
    </li>
  );
}
