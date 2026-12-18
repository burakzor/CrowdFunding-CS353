import AdminHeader from './_components/AdminHeader';

/** Frame for the administrator pages: the dark Ink admin header above page content. */
export default function AdminLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-screen flex-col bg-mist">
      <AdminHeader />
      <div className="flex flex-1 flex-col">{children}</div>
    </div>
  );
}
