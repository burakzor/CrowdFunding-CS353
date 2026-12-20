'use client';

import { useRouter } from 'next/navigation';

import Button from '@/components/ui/Button';
import { routes } from '@/constants/routes';
import { useLogout, useMe } from '@/hooks/useAuth';

import AdminMobileMenu from './AdminMobileMenu';

interface AdminSessionControlsProps {
  fallbackLabel: string;
}

/** Displays live signed-in administrator name and real `POST /api/auth/logout` action. */
export default function AdminSessionControls({ fallbackLabel }: AdminSessionControlsProps) {
  const router = useRouter();
  const { data: me } = useMe();
  const logoutMutation = useLogout();

  const adminLabel = me ? `${me.fullName} · Administrator` : fallbackLabel;

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push(routes.login);
      },
    });
  }

  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-sm whitespace-nowrap text-ink-muted xl:inline">{adminLabel}</span>
      <div className="hidden nav:block">
        <Button
          variant="outline-dark"
          disabled={logoutMutation.isPending}
          onClick={handleLogout}
          className="whitespace-nowrap"
        >
          {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
        </Button>
      </div>
      <AdminMobileMenu adminLabel={adminLabel} onLogout={handleLogout} />
    </div>
  );
}
