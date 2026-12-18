import PublicFooter from './_components/PublicFooter';
import PublicHeader from './_components/PublicHeader';

/** Frame for signed-out marketing pages: the public header, page content and the footer. */
export default function PublicLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-screen flex-col bg-mist">
      <PublicHeader />
      <main className="flex flex-1 flex-col">{children}</main>
      <PublicFooter />
    </div>
  );
}
