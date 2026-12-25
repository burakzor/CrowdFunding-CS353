import type { Metadata } from 'next';

import MemberAccessGate from '@/app/(member-layout)/_components/MemberAccessGate';
import ButtonLink from '@/components/ui/ButtonLink';
import PageTitle from '@/components/ui/PageTitle';
import { routes } from '@/constants/routes';

import FollowingList from './_components/FollowingList';

export const metadata: Metadata = {
  title: 'Following',
};

export default function FollowingPage() {
  return (
    <main className="mx-auto flex w-full max-w-reading flex-col gap-7 px-6 pt-10 pb-24">
      <PageTitle
        title="Following"
        description="Creators you follow. You’ll get a notification when one of them launches a campaign."
        action={
          <ButtonLink href={routes.notifications} variant="secondary">
            View notifications
          </ButtonLink>
        }
      />
      <MemberAccessGate description="Members see the creators they follow here.">
        <FollowingList />
      </MemberAccessGate>
    </main>
  );
}
