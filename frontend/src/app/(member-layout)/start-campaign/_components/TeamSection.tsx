'use client';

import { useState } from 'react';

import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { initialsFromName } from '@/lib/auth/schemas';
import type { TeamMemberApiResponse } from '@/lib/campaigns/detail-api';
import { avatarToneForId } from '@/lib/campaigns/mappers';
import { cn } from '@/lib/cn';
import { AppError } from '@/lib/http/app-error';

import {
  useInviteTeamMember,
  usePendingInvitations,
  useSearchInviteeCandidates,
} from '../_lib/hooks/useCampaignDraft';
import { TEAM_ROLES } from '../_lib/sample-data';
import {
  inviteMemberFormSchema,
  type InvitationCandidate,
  type TeamRoleValue,
} from '../_lib/schemas';
import FormField from './FormField';
import SectionHeading from './SectionHeading';

interface TeamSectionProps {
  campaignId: number | null;
  team: TeamMemberApiResponse[];
  isOwner: boolean;
  disabled?: boolean;
}

function formatRole(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

/** Step 4: live campaign team list + persisted pending invitations + owner-only search & invite flow. */
export default function TeamSection({ campaignId, team, isOwner, disabled }: TeamSectionProps) {
  const [query, setQuery] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<InvitationCandidate | null>(null);
  const [role, setRole] = useState<TeamRoleValue>('DESIGNER');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const trimmedQuery = query.trim();
  const canInvite = campaignId !== null && isOwner && !disabled;
  const canSearch = canInvite && trimmedQuery.length >= 2;
  const { data: pendingInvitations } = usePendingInvitations(isOwner ? campaignId : null);
  const {
    data: candidates,
    isFetching: searching,
    error: searchError,
  } = useSearchInviteeCandidates(canInvite ? campaignId : null, query);
  const inviteMember = useInviteTeamMember(campaignId ?? 0);

  if (!campaignId) {
    return (
      <Card as="section" className="flex flex-col gap-3">
        <SectionHeading step={4} title="Team" />
        <p className="m-0 rounded-field bg-mist px-4 py-3 text-sm text-slate">
          Save your campaign draft in Step 1 first to search and invite teammates.
        </p>
      </Card>
    );
  }

  function handleQueryChange(value: string) {
    setQuery(value);
    setErrorMessage(null);
    setStatusMessage(null);
    if (selectedCandidate && value.trim().toLowerCase() !== selectedCandidate.userName.toLowerCase()) {
      setSelectedCandidate(null);
    }
  }

  function handleSelectCandidate(candidate: InvitationCandidate) {
    setSelectedCandidate(candidate);
    setQuery(candidate.userName);
    setErrorMessage(null);
    setStatusMessage(null);
  }

  function handleInvite() {
    setErrorMessage(null);
    setStatusMessage(null);

    const parsed = inviteMemberFormSchema.safeParse({
      memberId: selectedCandidate?.memberId ?? 0,
      role,
    });
    if (!parsed.success) {
      setErrorMessage(parsed.error.issues[0]?.message ?? 'Select a member from search results.');
      return;
    }

    const target = selectedCandidate!;
    inviteMember.mutate(parsed.data, {
      onSuccess: (created) => {
        setStatusMessage(`Invitation sent to @${target.userName} as ${formatRole(created.role)}.`);
        setSelectedCandidate(null);
        setQuery('');
      },
      onError: (error) => {
        setErrorMessage(
          AppError.is(error) ? error.userMessage ?? 'Could not send invitation.' : 'Could not send invitation.',
        );
      },
    });
  }

  const pendingList = pendingInvitations ?? [];
  const candidateList = candidates ?? [];
  const searchErrorMsg = searchError
    ? AppError.is(searchError)
      ? searchError.userMessage ?? 'Could not search members.'
      : 'Could not search members.'
    : null;

  return (
    <Card as="section" className="flex flex-col gap-4">
      <SectionHeading step={4} title="Team" />
      {team.length > 0 ? (
        <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
          {team.map((member) => (
            <li key={member.userId} className="flex items-center gap-2.5 rounded-xl border border-line py-2 pr-3 pl-2">
              <Avatar initials={initialsFromName(member.fullName)} tone={avatarToneForId(member.userId)} size="sm" />
              <div className="flex flex-col">
                <strong className="text-sm">{member.fullName}</strong>
                <span className="text-xs text-slate">{formatRole(member.role)}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="m-0 text-sm text-slate">You will appear here as Owner once your draft is saved.</p>
      )}

      {pendingList.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <span className="text-meta font-semibold text-slate">Pending invitations ({pendingList.length})</span>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {pendingList.map((invite) => (
              <li
                key={invite.memberId}
                className="flex items-center gap-2.5 rounded-xl border border-line bg-mist py-1.5 pr-3 pl-2 text-sm text-body"
              >
                <Avatar initials={initialsFromName(invite.fullName)} tone={avatarToneForId(invite.memberId)} size="sm" />
                <div className="flex flex-col">
                  <span className="font-medium text-ink">
                    {invite.fullName}{' '}
                    <span className="text-xs font-normal text-slate" translate="no">
                      {`@${invite.userName}`}
                    </span>
                  </span>
                  <span className="text-xs text-slate">{`${formatRole(invite.role)} · Pending`}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {canInvite ? (
        <div className="flex flex-col gap-3">
          {errorMessage ? (
            <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
              {errorMessage}
            </p>
          ) : null}
          {statusMessage ? (
            <p role="status" className="m-0 rounded-field bg-primary-wash px-3.5 py-2 text-sm font-medium text-primary">
              {statusMessage}
            </p>
          ) : null}

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
            <FormField id="inv" label="Search by username or email" className="flex-1">
              <Input
                id="inv"
                value={query}
                onChange={(event) => handleQueryChange(event.target.value)}
                placeholder="Type at least 2 characters (e.g. elif)"
                autoComplete="off"
              />
            </FormField>
            <FormField id="role" label="Role" className="sm:w-50 sm:flex-none">
              <Select
                id="role"
                value={role}
                onChange={(event) => setRole(event.target.value as TeamRoleValue)}
                className="w-full"
              >
                {TEAM_ROLES.map((option) => (
                  <option key={option} value={option}>
                    {formatRole(option)}
                  </option>
                ))}
              </Select>
            </FormField>
            <Button
              type="button"
              variant="secondary"
              disabled={!selectedCandidate || inviteMember.isPending}
              onClick={handleInvite}
              className="flex-none"
            >
              {inviteMember.isPending ? 'Inviting…' : 'Invite'}
            </Button>
          </div>

          {selectedCandidate ? (
            <div className="flex items-center justify-between gap-2 rounded-field border border-primary/30 bg-primary-wash px-3 py-2 text-sm text-primary">
              <span>
                Selected member:{' '}
                <strong translate="no">{`@${selectedCandidate.userName}`}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedCandidate(null);
                  setQuery('');
                }}
                className="cursor-pointer border-0 bg-transparent text-meta font-semibold text-primary hover:underline"
              >
                Clear
              </button>
            </div>
          ) : null}

          {canSearch && !selectedCandidate ? (
            <div className="flex flex-col gap-1.5 rounded-xl border border-line bg-mist/60 p-2.5">
              {searchErrorMsg ? (
                <p role="alert" className="m-0 text-sm text-danger">
                  {searchErrorMsg}
                </p>
              ) : searching && candidateList.length === 0 ? (
                <p className="m-0 text-sm text-slate">Searching eligible members…</p>
              ) : candidateList.length > 0 ? (
                <>
                  <span className="px-1 text-meta text-slate">Select a member to invite</span>
                  <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
                    {candidateList.map((candidate) => (
                      <li key={candidate.memberId}>
                        <button
                          type="button"
                          onClick={() => handleSelectCandidate(candidate)}
                          className={cn(
                            'cursor-pointer rounded-field border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink transition hover:border-primary hover:bg-primary-wash hover:text-primary',
                          )}
                          translate="no"
                        >
                          {`@${candidate.userName}`}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="m-0 text-sm text-slate">No matching eligible members found.</p>
              )}
            </div>
          ) : null}
        </div>
      ) : !disabled && !isOwner ? (
        <p className="m-0 text-sm text-slate">Only the campaign owner can manage team invitations.</p>
      ) : null}

      <span className="text-meta text-slate">
        Invited members get a notification. Team members can’t back their own campaign.
      </span>
    </Card>
  );
}
