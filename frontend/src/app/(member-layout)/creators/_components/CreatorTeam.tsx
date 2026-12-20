import Avatar from '@/components/ui/Avatar';

import type { CreatorTeamMember } from '../_lib/types';

interface CreatorTeamProps {
  team: CreatorTeamMember[];
}

/** "Team behind the campaigns" chips. */
export default function CreatorTeam({ team }: CreatorTeamProps) {
  return (
    <section className="flex flex-col gap-3.5 rounded-card border border-line bg-surface p-6">
      <h2 className="m-0 font-display text-xl font-bold">Team behind the campaigns</h2>
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
        {team.map((member) => (
          <li key={member.userId} className="flex items-center gap-2.5 rounded-xl border border-line py-2.5 pr-3.5 pl-2.5">
            <Avatar initials={member.initials} tone={member.tone} size="md" />
            <div className="flex flex-col">
              <strong className="text-sm">{member.name}</strong>
              <span className="text-xs text-slate">{member.role}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
