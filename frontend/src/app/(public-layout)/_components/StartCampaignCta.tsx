'use client';

import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';

/** Session-aware creator CTA: links signed-in members straight to the campaign editor. */
export default function StartCampaignCta() {
  const { data: me } = useMe();

  if (me?.accountType === 'ADMIN') {
    return (
      <ButtonLink href={routes.adminReview} variant="highlight" size="xl" className="self-start">
        Go to Admin panel
      </ButtonLink>
    );
  }

  return (
    <ButtonLink
      href={me?.accountType === 'MEMBER' ? routes.startCampaign : routes.register}
      variant="highlight"
      size="xl"
      className="self-start"
    >
      Start a campaign
    </ButtonLink>
  );
}
