import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

import { SAMPLE_DRAFT_TIERS } from '../_lib/sample-data';

import SectionHeading from './SectionHeading';
import TierCard from './TierCard';

/** Step 2: the draft's reward tiers. Tier editing is not designed yet, so "Add tier" is inert. */
export default function RewardTiersSection() {
  return (
    <Card as="section" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <SectionHeading step={2} title="Reward tiers" />
        <Button variant="secondary">Add tier</Button>
      </div>
      {SAMPLE_DRAFT_TIERS.map((tier) => (
        <TierCard key={tier.number} tier={tier} />
      ))}
    </Card>
  );
}
