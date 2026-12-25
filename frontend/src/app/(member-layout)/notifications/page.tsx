import type { Metadata } from 'next';

import MemberAccessGate from '@/app/(member-layout)/_components/MemberAccessGate';
import ButtonLink from '@/components/ui/ButtonLink';
import PageTitle from '@/components/ui/PageTitle';
import { routes } from '@/constants/routes';

import DeadlineReminders from './_components/DeadlineReminders';
import NotificationsPanel from './_components/NotificationsPanel';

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
      <MemberAccessGate description="Members get campaign news and deadline reminders here.">
        <div className="flex flex-wrap items-start gap-6">
          <NotificationsPanel />
          <DeadlineReminders />
        </div>
      </MemberAccessGate>
    </main>
  );
}
