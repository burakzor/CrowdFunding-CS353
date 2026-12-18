'use client';

import { useState } from 'react';

import type { ReviewCampaign, ReviewDecision, ReviewStats } from '../_lib/types';
import { countDecisions } from '../_lib/utils';
import CampaignDetails from './CampaignDetails';
import DecisionPanel from './DecisionPanel';
import ReviewOverview from './ReviewOverview';
import ReviewQueue from './ReviewQueue';

interface ReviewBoardProps {
  queue: ReviewCampaign[];
  stats: ReviewStats;
}

/** Overview counts, the queue, and the selected campaign with its decision panel. */
export default function ReviewBoard({ queue, stats }: ReviewBoardProps) {
  const [selectedId, setSelectedId] = useState(queue[0]?.id);
  const [decisions, setDecisions] = useState<Record<string, ReviewDecision>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [triedReject, setTriedReject] = useState<Record<string, boolean>>({});

  const selected = queue.find((c) => c.id === selectedId) ?? queue[0];
  if (!selected) return null;

  const reason = reasons[selected.id] ?? '';
  const reasonMissing = Boolean(triedReject[selected.id]) && !reason.trim();

  function decide(decision: ReviewDecision) {
    setDecisions((prev) => ({ ...prev, [selected.id]: decision }));
  }

  function reject() {
    if (!reason.trim()) {
      setTriedReject((prev) => ({ ...prev, [selected.id]: true }));
      return;
    }
    decide('REJECTED');
  }

  return (
    <>
      <ReviewOverview
        pending={countDecisions(queue, decisions, undefined)}
        approved={stats.approvedThisWeek + countDecisions(queue, decisions, 'APPROVED')}
        rejected={stats.rejectedThisWeek + countDecisions(queue, decisions, 'REJECTED')}
        live={stats.liveCampaigns}
      />
      <div className="flex flex-wrap items-start gap-6">
        <ReviewQueue
          queue={queue}
          decisions={decisions}
          selectedId={selected.id}
          onSelect={(id) => setSelectedId(id)}
        />
        <div className="flex min-w-0 grow-999 basis-150 flex-col gap-4.5">
          <CampaignDetails campaign={selected} decision={decisions[selected.id]} />
          <DecisionPanel
            creator={selected.creator}
            decision={decisions[selected.id]}
            reason={reason}
            reasonMissing={reasonMissing}
            onReasonChange={(value) => setReasons((prev) => ({ ...prev, [selected.id]: value }))}
            onApprove={() => decide('APPROVED')}
            onReject={reject}
          />
        </div>
      </div>
    </>
  );
}
