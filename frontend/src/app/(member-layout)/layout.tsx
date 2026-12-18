import MemberHeader from './_components/MemberHeader';
import MobileTabBar from './_components/MobileTabBar';

/** Frame for every signed-in member page: the white Seedline header, page content and the phone tab bar. */
export default function MemberLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-screen flex-col bg-mist">
      <MemberHeader />
      <div className="flex flex-1 flex-col">{children}</div>
      <MobileTabBar />
    </div>
  );
}
