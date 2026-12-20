'use client';

import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { initialsFromName } from '@/lib/auth/schemas';
import type { TeamMemberApiResponse } from '@/lib/campaigns/detail-api';
import { avatarToneForId } from '@/lib/campaigns/mappers';

import { TEAM_ROLES } from '../_lib/sample-data';
import FormField from './FormField';
import SectionHeading from './SectionHeading';

interface TeamSectionProps {
  team: TeamMemberApiResponse[];
}

function formatRole(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

/** Step 4: live campaign team list. Invite-by-username waits for backend member lookup endpoint. */
export default function TeamSection({ team }: TeamSectionProps) {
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
      <div className="flex flex-col gap-2.5 opacity-65 sm:flex-row sm:items-end">
        <FormField id="inv" label="Invite a member by username" className="flex-1">
          <Input id="inv" disabled placeholder="Awaiting backend username lookup endpoint" />
        </FormField>
        <FormField id="role" label="Role" className="sm:w-50 sm:flex-none">
          <Select id="role" disabled defaultValue="DESIGNER" className="w-full">
            {TEAM_ROLES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </FormField>
        <Button variant="secondary" disabled className="flex-none">
          Invite
        </Button>
      </div>
      <span className="text-meta text-slate">
        Invited members get a notification. Team members can’t back their own campaign.
      </span>
    </Card>
  );
}
