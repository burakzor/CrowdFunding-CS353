import Avatar from '@/components/ui/Avatar';

import type { CommentAuthor } from '../_lib/types';

interface QaTeamAsideProps {
  team: CommentAuthor[];
}

/** Campaign team list and the "How tagging works" note beside the Q&A threads. */
export default function QaTeamAside({ team }: QaTeamAsideProps) {
  return (
    <aside className="flex shrink grow basis-75 flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
        <h2 className="m-0 font-display text-lg font-bold">Campaign team</h2>
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {team.map((member) => (
            <li key={member.id} className="flex items-center gap-2.5">
              <Avatar initials={member.initials} tone={member.tone} size="sm" />
              <div className="flex flex-col">
                <strong className="text-sm">{member.name}</strong>
                <span className="text-xs text-slate">{member.role}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2 rounded-2xl border border-amber-border bg-amber-tint px-5 py-4.5 text-amber-ink">
        <h2 className="m-0 text-sm font-bold">How tagging works</h2>
        <p className="m-0 text-meta leading-normal">
          A tagged team member gets a notification. Replies stay in the same thread on this campaign.
        </p>
      </section>
    </aside>
  );
}
