'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { useCampaignTeam, useCampaignTiers } from '@/hooks/useCampaignResources';
import { exploreCampaigns } from '@/lib/campaigns/api';
import { formatShortDate } from '@/lib/campaigns/mappers';
import type { CampaignApiResponse } from '@/lib/campaigns/schemas';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';
import { AppError } from '@/lib/http/app-error';
import { queryKeys } from '@/lib/http/query-keys';

import { useAdminReviewQueue, useReviewCampaign, useSuspendCampaign } from '../_lib/hooks/useAdminReview';
import { reviewPayloadSchema } from '../_lib/schemas';
import type { ReviewCampaign, ReviewDecision } from '../_lib/types';
import CampaignDetails from './CampaignDetails';
import DecisionPanel from './DecisionPanel';
import ReviewOverview from './ReviewOverview';
import ReviewQueue from './ReviewQueue';

interface LastDecisionNotice {
  kind: 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  title: string;
  detail: string;
}

function toReviewCampaign(
  campaign: CampaignApiResponse,
  tierCount?: number,
  teamCount?: number,
): ReviewCampaign {
  const categoryLabel = campaign.parentCategory
    ? `${campaign.parentCategory} · ${campaign.category}`
    : campaign.category;
  const deadlineLabel = formatShortDate(campaign.deadline);

  return {
    id: String(campaign.campaignId),
    title: campaign.title,
    creator: campaign.creatorName,
    category: categoryLabel,
    submittedOn: campaign.daysLeft !== null ? `${campaign.daysLeft}d until deadline` : `Ends ${deadlineLabel}`,
    goal: formatCurrency(campaign.fundingGoal),
    runs: `Ends ${deadlineLabel}`,
    rewardTiers: tierCount !== undefined ? `${tierCount} tier(s)` : 'Loading…',
    team: teamCount !== undefined ? `${teamCount} member(s)` : 'Loading…',
    description: campaign.description,
    checks: [
      { passed: campaign.fundingGoal > 0, text: `Funding goal ${formatCurrency(campaign.fundingGoal)} (> $0)` },
      { passed: Boolean(campaign.deadline), text: `Deadline set (${deadlineLabel})` },
      {
        passed: tierCount === undefined ? true : tierCount > 0,
        text: tierCount === undefined ? 'Checking reward tiers…' : `${tierCount} reward tier(s) attached`,
      },
    ],
  };
}

/** Live admin review queue (`GET /api/admin/campaigns`, `POST .../review`, `POST .../suspend`). */
export default function ReviewBoard() {
  const { data: me, isLoading: loadingMe } = useMe();
  const isAdmin = me?.accountType === 'ADMIN';

  const { data: queueData, isLoading: loadingQueue, error: queueError } = useAdminReviewQueue(isAdmin);
  const { data: livePage } = useQuery({
    queryKey: queryKeys.campaigns.explore({ sort: 'NEWEST', page: 0, size: 12 }),
    queryFn: () => exploreCampaigns({ sort: 'NEWEST', page: 0, size: 12 }),
    enabled: isAdmin,
  });

  const reviewMutation = useReviewCampaign();
  const suspendMutation = useSuspendCampaign();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decisions, setDecisions] = useState<Record<string, ReviewDecision>>({});
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [triedReject, setTriedReject] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [suspendError, setSuspendError] = useState<string | null>(null);
  const [confirmSuspendId, setConfirmSuspendId] = useState<number | null>(null);
  const [lastNotice, setLastNotice] = useState<LastDecisionNotice | null>(null);
  const [sessionApproved, setSessionApproved] = useState(0);
  const [sessionRejected, setSessionRejected] = useState(0);

  const rawQueue = queueData ?? [];
  const activeCampaign = rawQueue.find((c) => String(c.campaignId) === selectedId) ?? rawQueue[0] ?? null;
  const activeCampaignId = activeCampaign?.campaignId ?? null;

  const { data: activeTiers } = useCampaignTiers(activeCampaignId);
  const { data: activeTeam } = useCampaignTeam(activeCampaignId);

  if (loadingMe) {
    return <Card className="py-10 text-center text-sm text-slate">Checking administrator session…</Card>;
  }

  if (!isAdmin) {
    return (
      <Card className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 font-display text-xl font-bold">Administrator access required</h2>
          <p className="m-0 text-sm text-slate">Sign in on the Administrator tab to review submitted campaigns.</p>
        </div>
        <ButtonLink href={routes.loginWithReturn(routes.adminReview)} variant="dark">
          Go to administrator login
        </ButtonLink>
      </Card>
    );
  }

  if (loadingQueue) {
    return <Card className="py-10 text-center text-sm text-slate">Loading pending campaigns…</Card>;
  }

  if (queueError) {
    return (
      <Card className="py-8 text-sm text-danger">
        {AppError.is(queueError) ? queueError.userMessage ?? 'Could not load review queue.' : 'Could not load review queue.'}
      </Card>
    );
  }

  const queueViews = rawQueue.map((c) =>
    toReviewCampaign(
      c,
      c.campaignId === activeCampaignId ? activeTiers?.length : undefined,
      c.campaignId === activeCampaignId ? activeTeam?.length : undefined,
    ),
  );
  const selectedView = queueViews.find((c) => c.id === String(activeCampaignId)) ?? queueViews[0] ?? null;
  const liveCampaigns = livePage?.items ?? [];

  function submitReview(campaign: CampaignApiResponse, approve: boolean) {
    const key = String(campaign.campaignId);
    const reason = reasons[key] ?? '';
    setActionError(null);

    const parsed = reviewPayloadSchema.safeParse({ approve, reason: approve ? null : reason });
    if (!parsed.success) {
      if (!approve) setTriedReject((prev) => ({ ...prev, [key]: true }));
      return;
    }

    reviewMutation.mutate(
      { campaignId: campaign.campaignId, payload: parsed.data },
      {
        onSuccess: () => {
          setDecisions((prev) => ({ ...prev, [key]: approve ? 'APPROVED' : 'REJECTED' }));
          if (approve) {
            setSessionApproved((count) => count + 1);
            setLastNotice({
              kind: 'APPROVED',
              title: `Approved — ${campaign.title} is now live`,
              detail: `The creator was notified, and followers of ${campaign.creatorName} received a new campaign notification.`,
            });
          } else {
            setSessionRejected((count) => count + 1);
            setLastNotice({
              kind: 'REJECTED',
              title: `Rejected — ${campaign.title}`,
              detail: `Reason sent to ${campaign.creatorName}: ${parsed.data.reason}`,
            });
          }
        },
        onError: (error) => {
          setActionError(AppError.is(error) ? error.userMessage ?? 'Could not submit review.' : 'Could not submit review.');
        },
      },
    );
  }

  function confirmSuspend(campaign: CampaignApiResponse) {
    setSuspendError(null);
    suspendMutation.mutate(campaign.campaignId, {
      onSuccess: () => {
        setConfirmSuspendId(null);
        setLastNotice({
          kind: 'SUSPENDED',
          title: `Suspended — ${campaign.title}`,
          detail: 'The campaign is closed and all held pledges have been released back to backers.',
        });
      },
      onError: (error) => {
        setSuspendError(
          AppError.is(error) ? error.userMessage ?? 'Could not suspend campaign.' : 'Could not suspend campaign.',
        );
      },
    });
  }

  return (
    <>
      <ReviewOverview
        pending={rawQueue.length}
        approved={sessionApproved}
        rejected={sessionRejected}
        live={livePage?.total ?? liveCampaigns.length}
      />

      {lastNotice ? (
        <div
          role="status"
          className={cn(
            'flex flex-wrap items-start justify-between gap-3 rounded-xl border px-4 py-3.5',
            lastNotice.kind === 'APPROVED'
              ? 'border-primary/30 bg-primary-tint text-primary'
              : 'border-danger/30 bg-danger-tint text-danger-ink',
          )}
        >
          <div className="flex flex-col gap-0.5">
            <strong className="text-ui">{lastNotice.title}</strong>
            <span className="text-sm leading-normal">{lastNotice.detail}</span>
          </div>
          <button
            type="button"
            onClick={() => setLastNotice(null)}
            className="cursor-pointer border-0 bg-transparent px-1 text-meta font-semibold text-current hover:underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      {selectedView && activeCampaign ? (
        <div className="flex flex-wrap items-start gap-6">
          <ReviewQueue
            queue={queueViews}
            decisions={decisions}
            selectedId={selectedView.id}
            onSelect={(id) => {
              setSelectedId(id);
              setActionError(null);
            }}
          />
          <div className="flex min-w-0 grow-999 basis-150 flex-col gap-4.5">
            <CampaignDetails campaign={selectedView} decision={decisions[selectedView.id]} />
            <DecisionPanel
              creator={selectedView.creator}
              decision={decisions[selectedView.id]}
              reason={reasons[selectedView.id] ?? ''}
              reasonMissing={Boolean(triedReject[selectedView.id]) && !(reasons[selectedView.id] ?? '').trim()}
              isSubmitting={reviewMutation.isPending}
              errorMessage={actionError}
              onReasonChange={(value) => setReasons((prev) => ({ ...prev, [selectedView.id]: value }))}
              onApprove={() => submitReview(activeCampaign, true)}
              onReject={() => submitReview(activeCampaign, false)}
            />
          </div>
        </div>
      ) : (
        <Card className="py-10 text-center text-sm text-slate">
          The review queue is empty — no campaigns are waiting for approval right now.
        </Card>
      )}

      {liveCampaigns.length > 0 ? (
        <Card as="section" className="flex flex-col gap-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="m-0 font-display text-xl font-bold">Live campaigns moderation</h2>
            <span className="text-meta text-slate">Suspending a live campaign releases all held pledges back to backers.</span>
          </div>
          {suspendError ? (
            <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
              {suspendError}
            </p>
          ) : null}
          <ul className="m-0 flex list-none flex-col divide-y divide-line p-0">
            {liveCampaigns.map((campaign) => {
              const confirming = confirmSuspendId === campaign.campaignId;
              return (
                <li key={campaign.campaignId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <div className="flex items-center gap-2">
                      <Link href={routes.campaign(campaign.campaignId)} className="text-ui font-semibold text-ink no-underline hover:text-primary">
                        {campaign.title}
                      </Link>
                      <Badge tone="success">Live</Badge>
                    </div>
                    <span className="text-meta text-slate">
                      {`by ${campaign.creatorName} · ${formatCurrency(campaign.currentAmount)} of ${formatCurrency(campaign.fundingGoal)}`}
                    </span>
                  </div>
                  {confirming ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-field border border-danger/30 bg-danger-tint px-3 py-2">
                      <span className="text-meta font-semibold text-danger-ink">
                        Close campaign &amp; refund all held pledges? This can’t be undone.
                      </span>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={suspendMutation.isPending}
                        onClick={() => confirmSuspend(campaign)}
                      >
                        {suspendMutation.isPending ? 'Suspending…' : 'Confirm suspend'}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={suspendMutation.isPending}
                        onClick={() => {
                          setConfirmSuspendId(null);
                          setSuspendError(null);
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={suspendMutation.isPending}
                      onClick={() => {
                        setConfirmSuspendId(campaign.campaignId);
                        setSuspendError(null);
                      }}
                    >
                      Suspend
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
      ) : null}
    </>
  );
}
