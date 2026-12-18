export type ReviewDecision = 'APPROVED' | 'REJECTED';

export interface AutomaticCheck {
  passed: boolean;
  text: string;
}

export interface ReviewCampaign {
  id: string;
  title: string;
  creator: string;
  category: string;
  submittedOn: string;
  goal: string;
  runs: string;
  rewardTiers: string;
  team: string;
  description: string;
  checks: AutomaticCheck[];
}

export interface ReviewStats {
  approvedThisWeek: number;
  rejectedThisWeek: number;
  liveCampaigns: number;
}
