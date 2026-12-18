import type { ReviewCampaign, ReviewDecision } from './types';

export function countDecisions(
  campaigns: ReviewCampaign[],
  decisions: Record<string, ReviewDecision>,
  decision: ReviewDecision | undefined,
) {
  return campaigns.filter((c) => decisions[c.id] === decision).length;
}
