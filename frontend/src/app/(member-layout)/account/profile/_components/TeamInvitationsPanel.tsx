'use client';

import Link from 'next/link';
import { useState } from 'react';

import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';

import type { InvitationStatus, TeamInvitation } from '../_lib/types';

interface TeamInvitationsPanelProps {
  invitations: TeamInvitation[];
}

const ROLE_LABELS: Record<TeamInvitation['role'], string> = {
  MANAGER: 'Manager',
  DESIGNER: 'Designer',
  ENGINEER: 'Engineer',
  MARKETER: 'Marketer',
  DEVELOPER: 'Developer',
  OTHER: 'Collaborator',
};

/** Campaign team invitations (`GET /api/me/invitations`, `PUT /api/me/invitations/{campaignId}?accept=`). */
export default function TeamInvitationsPanel({ invitations }: TeamInvitationsPanelProps) {
  const [statuses, setStatuses] = useState<Record<number, InvitationStatus>>({});

  function respond(campaignId: number, accept: boolean) {
    setStatuses((prev) => ({ ...prev, [campaignId]: accept ? 'ACCEPTED' : 'DECLINED' }));
  }

  const pendingCount = invitations.filter((inv) => (statuses[inv.campaignId] ?? inv.status) === 'PENDING').length;

  return (
    <Card as="section" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <h2 className="m-0 font-display text-xl font-bold">Team invitations</h2>
          <Badge tone={pendingCount > 0 ? 'amber' : 'neutral'}>{`${pendingCount} pending`}</Badge>
        </div>
        <span className="text-meta text-slate">Accepted teammates can manage surveys and shipments.</span>
      </div>

      {invitations.length === 0 ? (
        <p key="empty" className="m-0 rounded-field bg-mist px-4 py-3 text-sm text-slate">
          You have no campaign team invitations right now.
        </p>
      ) : (
        <ul key="list" className="m-0 flex list-none flex-col gap-3 p-0">
          {invitations.map((inv) => {
            const status = statuses[inv.campaignId] ?? inv.status;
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
                      {inv.campaignTitle}
                    </Link>
                    <Badge tone="neutral">{ROLE_LABELS[inv.role]}</Badge>
                  </div>
                  <span className="text-meta text-slate">{`Invited by ${inv.creatorName} · ${inv.invitedAt}`}</span>
                </div>

                {status === 'PENDING' ? (
                  <div key="actions" className="flex items-center gap-2">
                    <Button variant="primary" size="sm" onClick={() => respond(inv.campaignId, true)}>
                      Accept
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => respond(inv.campaignId, false)}>
                      Decline
                    </Button>
                  </div>
                ) : (
                  <Badge key="resolved" tone={status === 'ACCEPTED' ? 'success' : 'neutral'}>
                    {status === 'ACCEPTED' ? 'Accepted' : 'Declined'}
                  </Badge>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
