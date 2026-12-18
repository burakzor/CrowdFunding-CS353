import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import { formatCurrencyCents } from '@/lib/format';

import { STATUS_TAG } from '../_lib/constants';
import type { MyPledge } from '../_lib/types';

interface PledgeOverviewProps {
  pledge: MyPledge;
}

/** Selected pledge: title, status, reward, shipping region, date, amount and a status note. */
export default function PledgeOverview({ pledge }: PledgeOverviewProps) {
  const tag = STATUS_TAG[pledge.status];
  const facts = [
    { label: 'Reward', value: pledge.tier },
    { label: 'Shipping to', value: pledge.region },
    { label: 'Pledged on', value: pledge.pledgedOn },
    { label: 'Amount', value: formatCurrencyCents(pledge.amount) },
  ];

  return (
    <Card as="section" padding="none" className="flex flex-col gap-2.5 px-6 py-5.5">
      <div className="flex flex-wrap justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">{pledge.title}</h2>
        <Badge tone={tag.tone} size="md">
          {tag.label}
        </Badge>
      </div>
      <dl className="m-0 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs text-slate">{fact.label}</dt>
            <dd className="m-0 mt-0.5 font-semibold">{fact.value}</dd>
          </div>
        ))}
      </dl>
      <p className="m-0 text-sm leading-normal text-body">{pledge.note}</p>
    </Card>
  );
}
