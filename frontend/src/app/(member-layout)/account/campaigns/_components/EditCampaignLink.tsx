'use client';

import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { useCampaignTeam } from '@/hooks/useCampaignResources';

import type { MyCampaign } from '../_lib/schemas';

interface EditCampaignLinkProps {
  campaign: MyCampaign;
  label: string;
}

/** Opens the campaign editor. Only for the owner and MANAGERs: the backend rejects edits by other team roles. */
export default function EditCampaignLink({ campaign, label }: EditCampaignLinkProps) {
  const { data: me } = useMe();
  const isOwner = me?.userId === campaign.creatorId;
  // The owner needs no role lookup.
  const { data: team } = useCampaignTeam(me && !isOwner ? campaign.campaignId : null);
  const isManager = team?.some((member) => member.userId === me?.userId && member.role === 'MANAGER') ?? false;

  if (!isOwner && !isManager) return null;
  return (
    <div className="flex gap-2.5">
      <ButtonLink href={routes.editCampaign(campaign.campaignId)}>{label}</ButtonLink>
    </div>
  );
}
