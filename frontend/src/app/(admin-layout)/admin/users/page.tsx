import type { Metadata } from 'next';

import PageTitle from '@/components/ui/PageTitle';

import CategoriesPanel from './_components/CategoriesPanel';
import CreateAdminForm from './_components/CreateAdminForm';
import UsersPanel from './_components/UsersPanel';
import { SAMPLE_CATEGORIES, SAMPLE_USERS } from './_lib/sample-data';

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
      <UsersPanel users={SAMPLE_USERS} />
      <div className="flex flex-wrap items-start gap-6">
        <CreateAdminForm />
        <CategoriesPanel categories={SAMPLE_CATEGORIES} />
      </div>
    </main>
  );
}
