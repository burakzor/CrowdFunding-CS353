'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { useMe } from '@/hooks/useAuth';
import { formatShortDate } from '@/lib/campaigns/mappers';
import { AppError } from '@/lib/http/app-error';

import { ACCOUNT_STATUSES } from '../_lib/constants';
import { useAdminUsers, useUpdateAdminUserStatus } from '../_lib/hooks/useAdminUsers';
import { updateUserStatusSchema, type UserSummaryApiResponse } from '../_lib/schemas';
import type { AccountStatus, PlatformUser, UserRole } from '../_lib/types';
import UsersTable from './UsersTable';

const PAGE_SIZE = 20;

const ROLE_LABEL: Record<string, UserRole> = {
  ADMIN: 'Admin',
  CREATOR: 'Creator',
  BACKER: 'Backer',
};

const ACCOUNT_STATUS_LABEL: Record<AccountStatus, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended',
  DISABLED: 'Disabled',
};

function toPlatformUser(user: UserSummaryApiResponse): PlatformUser {
  const roles = user.roles
    .map((role) => ROLE_LABEL[role.toUpperCase()])
    .filter((role): role is UserRole => Boolean(role));

  return {
    id: String(user.userId),
    name: user.fullName,
    handle: user.userName,
    email: user.userEmail,
    roles,
    registeredOn: formatShortDate(user.registrationDate),
    status: user.status,
  };
}

/** Live user search, status filter, pagination, and account status updates (`GET/PATCH /api/admin/users`). */
export default function UsersPanel() {
  const { data: me } = useMe();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(0);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(null);

  const { data, isLoading, error } = useAdminUsers(
    {
      q: query,
      status: statusFilter === 'ALL' ? null : statusFilter,
      page,
      size: PAGE_SIZE,
    },
    me?.accountType === 'ADMIN',
  );

  const statusMutation = useUpdateAdminUserStatus();

  const users = (data?.items ?? []).map(toPlatformUser);
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function handleStatusChange(userId: number, status: AccountStatus) {
    setFeedback(null);
    const parsed = updateUserStatusSchema.safeParse({ status });
    if (!parsed.success) return;

    setUpdatingId(userId);
    statusMutation.mutate(
      { userId, status: parsed.data.status },
      {
        onSuccess: (updated) => {
          setFeedback({
            kind: 'success',
            message: `Updated @${updated.userName} status to ${ACCOUNT_STATUS_LABEL[updated.status]}.`,
          });
        },
        onError: (err) => {
          setFeedback({
            kind: 'error',
            message: AppError.is(err) ? err.userMessage ?? 'Could not update account status.' : 'Could not update account status.',
          });
        },
        onSettled: () => {
          setUpdatingId(null);
        },
      },
    );
  }

  return (
    <Card as="section" padding="none" className="flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4.5">
        <div className="flex items-baseline gap-2.5">
          <h2 className="m-0 font-display text-xl font-bold">Users</h2>
          {!isLoading ? <span className="text-meta text-slate">{`${total} total`}</span> : null}
        </div>
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <div className="w-full sm:w-72">
            <label htmlFor="user-search" className="sr-only">
              Search users
            </label>
            <Input
              id="user-search"
              value={query}
              placeholder="Search by name, user name or email"
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(0);
              }}
            />
          </div>
          <label htmlFor="user-status-filter" className="sr-only">
            Filter by status
          </label>
          <Select
            id="user-status-filter"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as AccountStatus | 'ALL');
              setPage(0);
            }}
          >
            <option value="ALL">All statuses</option>
            {ACCOUNT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {ACCOUNT_STATUS_LABEL[status]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {feedback ? (
        <p
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={
            feedback.kind === 'error'
              ? 'm-0 border-b border-line bg-danger-tint px-5 py-2.5 text-sm font-medium text-danger'
              : 'm-0 border-b border-line bg-primary-wash px-5 py-2.5 text-sm font-medium text-primary'
          }
        >
          {feedback.message}
        </p>
      ) : null}

      {isLoading ? (
        <p className="m-0 px-5 py-10 text-center text-sm text-slate">Loading users…</p>
      ) : error ? (
        <p role="alert" className="m-0 px-5 py-8 text-center text-sm text-danger">
          {AppError.is(error) ? error.userMessage ?? 'Could not load users.' : 'Could not load users.'}
        </p>
      ) : users.length === 0 ? (
        <p className="m-0 px-5 py-10 text-center text-sm text-slate">No users match your search.</p>
      ) : (
        <UsersTable
          users={users}
          currentAdminId={me?.userId ?? null}
          updatingUserId={updatingId}
          onStatusChange={handleStatusChange}
        />
      )}

      {totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-line px-5 py-3 text-sm">
          <span className="text-slate">{`Page ${page + 1} of ${totalPages}`}</span>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}

      <p className="m-0 bg-mist px-5 py-3.5 text-meta text-slate">
        Suspended and disabled users can’t log in. A suspended creator’s live campaigns stay visible to backers until an
        administrator suspends them.
      </p>
    </Card>
  );
}
