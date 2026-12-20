import type { TeamMemberApiResponse } from '@/lib/campaigns/detail-api';
import { routes } from '@/constants/routes';
import { daysLeftLabel, formatDate, initialsOf } from '@/lib/format';
import { toneForId } from '@/lib/tone';

import type { CreatorCampaignResponse } from './schemas';
import type { CreatorCampaign, CreatorTeamMember } from './types';

const BLURB_MAX = 140;

const STATUS_LABEL: Record<string, string> = {
  LIVE: 'Live',
  SUCCESSFUL: 'Funded',
  FAILED: 'Not funded',
};

/** First paragraph of the description, cut at a word boundary. */
function blurbOf(description: string) {
  const first = description.split(/\n+/).find((line) => line.trim()) ?? '';
  if (first.length <= BLURB_MAX) return first.trim();
  return `${first.slice(0, first.lastIndexOf(' ', BLURB_MAX)).trim()}…`;
}

function whenLabel(campaign: CreatorCampaignResponse) {
  if (campaign.status === 'LIVE') return campaign.daysLeft === null ? 'Live' : daysLeftLabel(campaign.daysLeft);
  return campaign.deadline ? `Ended ${formatDate(campaign.deadline)}` : 'Ended';
}

export function toCreatorCampaign(campaign: CreatorCampaignResponse): CreatorCampaign {
  return {
    id: campaign.campaignId,
    title: campaign.title,
    blurb: blurbOf(campaign.description),
    status: campaign.status === 'LIVE' ? 'live' : 'ended',
    statusLabel: STATUS_LABEL[campaign.status] ?? campaign.status,
    raised: campaign.currentAmount,
    goal: campaign.fundingGoal,
    when: whenLabel(campaign),
    tone: toneForId(campaign.campaignId),
    href: routes.campaign(campaign.campaignId),
  };
}

function roleLabel(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

/** One entry per person across several campaign teams, with each distinct role listed once. */
export function mergeTeams(teams: TeamMemberApiResponse[][]): CreatorTeamMember[] {
  const byUser = new Map<number, { name: string; roles: string[] }>();
  for (const member of teams.flat()) {
    const entry = byUser.get(member.userId) ?? { name: member.fullName, roles: [] };
    const role = roleLabel(member.role);
    if (!entry.roles.includes(role)) entry.roles.push(role);
    byUser.set(member.userId, entry);
  }
  return Array.from(byUser, ([userId, entry]) => ({
    userId,
    name: entry.name,
    role: entry.roles.join(' · '),
    initials: initialsOf(entry.name),
    tone: toneForId(userId),
  }));
}
