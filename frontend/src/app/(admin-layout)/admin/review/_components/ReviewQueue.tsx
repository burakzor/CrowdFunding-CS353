import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import { cn } from '@/lib/cn';

import { REVIEW_STATE } from '../_lib/constants';
import type { ReviewCampaign, ReviewDecision } from '../_lib/types';

interface ReviewQueueProps {
  queue: ReviewCampaign[];
  decisions: Record<string, ReviewDecision>;
  selectedId: string;
  onSelect: (id: string) => void;
}

export default function ReviewQueue({ queue, decisions, selectedId, onSelect }: ReviewQueueProps) {
  return (
    <Card as="section" padding="none" aria-label="Review queue" className="min-w-0 grow basis-95 overflow-hidden">
      <div className="flex justify-between border-b border-line px-5 py-4">
        <h2 className="m-0 font-display text-lg font-bold">Queue</h2>
        <span className="text-meta text-slate">Oldest first</span>
      </div>
      <ul className="m-0 list-none p-0">
        {queue.map((campaign) => {
          const selected = campaign.id === selectedId;
          const state = REVIEW_STATE[decisions[campaign.id] ?? 'PENDING'];
          return (
            <li key={campaign.id} className="border-b border-line">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(campaign.id)}
                className={cn(
                  'flex w-full cursor-pointer flex-col gap-1 border-0 px-5 py-3.5 text-left text-ink',
                  selected ? 'bg-primary-wash' : 'bg-surface hover:bg-mist',
                )}
              >
                <span className="flex w-full justify-between gap-2">
                  <strong className="text-ui">{campaign.title}</strong>
                  <Badge tone={state.tone}>{state.label}</Badge>
                </span>
                <span className="text-meta text-slate">{`${campaign.creator} · ${campaign.goal} · ${campaign.submittedOn}`}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
