import type { Metadata } from 'next';

import PageTitle from '@/components/ui/PageTitle';

import AdminUsersWorkspace from './_components/AdminUsersWorkspace';

export const metadata: Metadata = {
  title: 'Users & categories',
};

export default function UsersAndCategoriesPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-6 pt-9 pb-24">
      <PageTitle
        title="Users & categories"
        description="Manage account status, create administrator accounts and maintain the category tree."
      />
      <AdminUsersWorkspace />
    </main>
  );
}
