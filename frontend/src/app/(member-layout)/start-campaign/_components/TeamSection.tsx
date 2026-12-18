'use client';

import { useState } from 'react';

import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';

import { SAMPLE_TEAM, TEAM_ROLES } from '../_lib/sample-data';
import type { DraftTeamMember, TeamRole } from '../_lib/types';
import { roleLabel } from '../_lib/utils';

import FormField from './FormField';
import SectionHeading from './SectionHeading';

const DEFAULT_ROLE: TeamRole = 'DESIGNER';

function invitedMember(username: string, role: TeamRole): DraftTeamMember {
  return {
    name: username,
    role: `${roleLabel(role)} · invited`,
    initials: username.slice(0, 2).toUpperCase(),
    tone: 'sky',
  };
}

function isTeamRole(value: string): value is TeamRole {
  return (TEAM_ROLES as string[]).includes(value);
}

/** Step 4: team members and an "invite by user name" row. Invites stay local until the API exists. */
export default function TeamSection() {
  const [team, setTeam] = useState(SAMPLE_TEAM);
  const [invite, setInvite] = useState('');
  const [role, setRole] = useState<TeamRole>(DEFAULT_ROLE);

  function handleInvite() {
    const username = invite.trim();
    // Names key the list, and inviting the same person twice is meaningless.
    if (!username || team.some((member) => member.name === username)) return;
    setTeam((members) => [...members, invitedMember(username, role)]);
    setInvite('');
  }

  return (
    <Card as="section" className="flex flex-col gap-4">
      <SectionHeading step={4} title="Team" />
      <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
        {team.map((member) => (
          <li key={member.name} className="flex items-center gap-2.5 rounded-xl border border-line py-2 pr-3 pl-2">
            <Avatar initials={member.initials} tone={member.tone} size="sm" />
            <div className="flex flex-col">
              <strong className="text-sm">{member.name}</strong>
              <span className="text-xs text-slate">{member.role}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
        <FormField id="inv" label="Invite a member by user name" className="flex-1">
          <Input id="inv" value={invite} onChange={(event) => setInvite(event.target.value)} placeholder="e.g. senakurt" />
        </FormField>
        <FormField id="role" label="Role" className="sm:w-50 sm:flex-none">
          <Select
            id="role"
            value={role}
            onChange={(event) => {
              if (isTeamRole(event.target.value)) setRole(event.target.value);
            }}
            className="w-full"
          >
            {TEAM_ROLES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </FormField>
        <Button variant="secondary" onClick={handleInvite} className="flex-none">
          Invite
        </Button>
      </div>
      <span className="text-meta text-slate">
        Invited members get a notification. Team members can’t back their own campaign.
      </span>
    </Card>
  );
}
