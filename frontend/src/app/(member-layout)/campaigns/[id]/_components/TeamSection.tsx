import Avatar from '@/components/ui/Avatar';

import type { TeamMember } from '../../_lib/types';
import SectionHeading from './SectionHeading';

interface TeamSectionProps {
  team: TeamMember[];
}

/** Campaign team cards with role tags. */
export default function TeamSection({ team }: TeamSectionProps) {
  return (
    <section id="team" className="flex scroll-mt-20 flex-col gap-2.5 md:gap-4.5">
      <SectionHeading>Campaign team</SectionHeading>
      <ul className="m-0 grid list-none grid-cols-1 gap-2 p-0 sm:grid-cols-2 md:gap-3.5 xl:grid-cols-3">
        {team.map((member) => (
          <li
            key={member.name}
            className="flex items-center gap-3.5 rounded-tile border border-line bg-surface p-3 md:p-4"
          >
            <Avatar initials={member.initials} tone={member.tone} size="xl" />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-ui font-semibold">{member.name}</span>
              <span className="self-start rounded-md bg-subtle px-2 py-0.5 text-xs font-semibold text-body">
                {member.role}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
