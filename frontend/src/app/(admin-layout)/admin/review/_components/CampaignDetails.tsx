import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';

import { REVIEW_STATE } from '../_lib/constants';
import type { ReviewCampaign, ReviewDecision } from '../_lib/types';
import AutomaticChecks from './AutomaticChecks';

interface CampaignDetailsProps {
  campaign: ReviewCampaign;
  decision: ReviewDecision | undefined;
}

const FACTS: { label: string; key: 'goal' | 'runs' | 'rewardTiers' | 'team' }[] = [
  { label: 'Funding goal', key: 'goal' },
  { label: 'Runs', key: 'runs' },
  { label: 'Reward tiers', key: 'rewardTiers' },
  { label: 'Team', key: 'team' },
];

export default function CampaignDetails({ campaign, decision }: CampaignDetailsProps) {
  const state = REVIEW_STATE[decision ?? 'PENDING'];

  return (
    <Card as="section" className="flex flex-col gap-3.5">
      <div className="flex flex-wrap justify-between gap-2.5">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 font-display text-title-sm font-bold">{campaign.title}</h2>
          <span className="text-sm text-slate">{`by ${campaign.creator} · ${campaign.category} · submitted ${campaign.submittedOn}`}</span>
        </div>
        <Badge tone={state.tone} size="md" className="self-start">
          {state.label}
        </Badge>
      </div>
      <p className="m-0 text-ui leading-relaxed text-body">{campaign.description}</p>
      <dl className="m-0 grid grid-cols-2 gap-3 rounded-xl bg-mist px-4 py-3.5 text-sm lg:grid-cols-4">
        {FACTS.map((fact) => (
          <div key={fact.key}>
            <dt className="text-xs text-slate">{fact.label}</dt>
            <dd className="m-0 mt-0.5 font-bold">{campaign[fact.key]}</dd>
          </div>
        ))}
      </dl>
      <h3 className="m-0 mt-1 text-ui font-bold">Automatic checks</h3>
      <AutomaticChecks checks={campaign.checks} />
    </Card>
  );
}
