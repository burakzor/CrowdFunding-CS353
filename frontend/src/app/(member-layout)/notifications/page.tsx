import type { Metadata } from 'next';

import ButtonLink from '@/components/ui/ButtonLink';
import PageTitle from '@/components/ui/PageTitle';
import { routes } from '@/constants/routes';

import DeadlineReminders from './_components/DeadlineReminders';
import NotificationsPanel from './_components/NotificationsPanel';
import { SAMPLE_NOTIFICATIONS } from './_lib/sample-data';

export const metadata: Metadata = {
  title: 'Notifications',
};

export default function NotificationsPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-7 px-6 pt-10 pb-24">
      <PageTitle
        title="Notifications"
        description="New campaigns, funding results and alerts before the deadlines you care about."
        action={
          <ButtonLink href={routes.following} variant="secondary">
            Manage follows
          </ButtonLink>
        }
      />
      <div className="flex flex-wrap items-start gap-6">
        <NotificationsPanel notifications={SAMPLE_NOTIFICATIONS} />
        <DeadlineReminders />
      </div>
    </main>
  );
}
