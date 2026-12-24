'use client';

import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';

import CategoriesPanel from './CategoriesPanel';
import CreateAdminForm from './CreateAdminForm';
import UsersPanel from './UsersPanel';

/** Gates `/admin/users` behind an administrator session and renders live users, admin creation, and categories. */
export default function AdminUsersWorkspace() {
  const { data: me, isLoading } = useMe();

  if (isLoading) {
    return <Card className="py-10 text-center text-sm text-slate">Checking administrator session…</Card>;
  }

  if (me?.accountType !== 'ADMIN') {
    return (
      <Card className="flex flex-col items-start gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="m-0 font-display text-xl font-bold">Administrator access required</h2>
          <p className="m-0 text-sm text-slate">
            Sign in on the Administrator tab to manage users, create administrators, and maintain categories.
          </p>
        </div>
        <ButtonLink href={routes.loginWithReturn(routes.adminUsers)} variant="dark">
          Go to administrator login
        </ButtonLink>
      </Card>
    );
  }

  return (
    <>
      <UsersPanel />
      <div className="flex flex-wrap items-start gap-6">
        <CreateAdminForm />
        <CategoriesPanel />
      </div>
    </>
  );
}
