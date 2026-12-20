'use client';

import Link from 'next/link';
import { useState } from 'react';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { errorMessage } from '@/lib/http/error-message';

import { useRespondToInvitation, useTeamInvitations } from '../_lib/hooks/useTeamInvitations';
import type { TeamRole } from '../_lib/invitation-schemas';

type Answer = 'ACCEPTED' | 'DECLINED';

const ROLE_LABELS: Record<TeamRole, string> = {
  MANAGER: 'Manager',
  DESIGNER: 'Designer',
  ENGINEER: 'Engineer',
  MARKETER: 'Marketer',
  DEVELOPER: 'Developer',
  OTHER: 'Collaborator',
};

function roleLabel(role: string) {
  return role in ROLE_LABELS ? ROLE_LABELS[role as TeamRole] : role;
}

/** Campaign team invitations (`GET /api/me/invitations`, `PUT /api/me/invitations/{campaignId}?accept=`). */
export default function TeamInvitationsPanel() {
  const { data: invitations, isPending, isError, error, refetch } = useTeamInvitations();
  const respond = useRespondToInvitation();
  const [answers, setAnswers] = useState<Record<number, Answer>>({});

  function answer(campaignId: number, accept: boolean) {
    respond.mutate(
      { campaignId, accept },
      { onSuccess: () => setAnswers((prev) => ({ ...prev, [campaignId]: accept ? 'ACCEPTED' : 'DECLINED' })) },
    );
  }

  const pendingCount = (invitations ?? []).filter((inv) => !answers[inv.campaignId]).length;

  return (
    <Card as="section" aria-busy={isPending} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h2 className="m-0 font-display text-xl font-bold">Team invitations</h2>
          {invitations ? (
            <Badge tone={pendingCount > 0 ? 'amber' : 'neutral'}>{`${pendingCount} pending`}</Badge>
          ) : null}
        </div>
        <span className="text-meta text-slate">Accepted teammates can manage surveys and shipments.</span>
      </div>

      {isError ? (
        <QueryErrorMessage key="error" error={error} subject="your invitations" onRetry={() => void refetch()} />
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 text-sm text-slate">
          Loading invitations…
        </p>
      ) : null}
      {respond.isError ? (
        <p key="respond-error" role="alert" className="m-0 text-sm text-danger">
          {errorMessage(respond.error)}
        </p>
      ) : null}
      {invitations && invitations.length === 0 ? (
        <p key="empty" className="m-0 rounded-field bg-mist px-4 py-3 text-sm text-slate">
          You have no campaign team invitations right now.
        </p>
      ) : null}
      {invitations && invitations.length > 0 ? (
        <ul key="list" className="m-0 flex list-none flex-col gap-3 p-0">
          {invitations.map((inv) => {
            const result = answers[inv.campaignId];
            const busy = respond.isPending && respond.variables?.campaignId === inv.campaignId;
            return (
              <li
                key={inv.campaignId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-mist/60 px-4 py-3.5"
              >
                <div className="flex min-w-0 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={routes.campaign(inv.campaignId)}
                      className="text-ui font-semibold text-ink no-underline hover:text-primary"
                    >
                      {inv.title}
                    </Link>
                    <Badge tone="neutral">{roleLabel(inv.role)}</Badge>
                  </div>
                  <span className="text-meta text-slate">{`You’re invited to join the team as ${roleLabel(inv.role).toLowerCase()}.`}</span>
                </div>

                {result ? (
                  <Badge key="resolved" tone={result === 'ACCEPTED' ? 'success' : 'neutral'}>
                    {result === 'ACCEPTED' ? 'Accepted' : 'Declined'}
                  </Badge>
                ) : (
                  <div key="actions" className="flex items-center gap-2">
                    <Button variant="primary" size="sm" disabled={busy} onClick={() => answer(inv.campaignId, true)}>
                      Accept
                    </Button>
                    <Button variant="secondary" size="sm" disabled={busy} onClick={() => answer(inv.campaignId, false)}>
                      Decline
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : null}
    </Card>
  );
}
