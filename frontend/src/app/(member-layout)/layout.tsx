import { Suspense } from 'react';

import MemberHeader from './_components/MemberHeader';
import MemberHeaderSlot from './_components/MemberHeaderSlot';
import MobileTabBar from './_components/MobileTabBar';

/** Frame for every signed-in member page: the white Seedline header, page content and the phone tab bar. */
export default function MemberLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-screen flex-col bg-mist">
      <Suspense fallback={<div className="h-17 border-b border-line bg-surface" />}>
        <MemberHeaderSlot>
          <MemberHeader />
        </MemberHeaderSlot>
      </Suspense>
      <div className="flex flex-1 flex-col">{children}</div>
      <Suspense fallback={null}>
        <MobileTabBar />
      </Suspense>
    </div>
  );
}
