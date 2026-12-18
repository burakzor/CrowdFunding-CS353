'use client';

import { useState } from 'react';

import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';

import type { AccountStatus, PlatformUser } from '../_lib/types';
import { filterUsers } from '../_lib/utils';
import UsersTable from './UsersTable';

interface UsersPanelProps {
  users: PlatformUser[];
}

/** User search plus the users table with an editable account status per row. */
export default function UsersPanel({ users }: UsersPanelProps) {
  const [query, setQuery] = useState('');
  const [statuses, setStatuses] = useState<Record<string, AccountStatus>>({});

  const visible = filterUsers(users, query).map((user) => ({ ...user, status: statuses[user.id] ?? user.status }));

  return (
    <Card as="section" padding="none" className="flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4.5">
        <h2 className="m-0 font-display text-xl font-bold">Users</h2>
        <div className="w-full sm:w-90">
          <label htmlFor="user-search" className="sr-only">
            Search users
          </label>
          <Input
            id="user-search"
            value={query}
            placeholder="Search by name, user name or email"
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>
      <UsersTable
        users={visible}
        onStatusChange={(id, status) => setStatuses((prev) => ({ ...prev, [id]: status }))}
      />
      <p className="m-0 bg-mist px-5 py-3.5 text-meta text-slate">
        Suspended and disabled users can’t log in. A suspended creator’s live campaigns stay visible to backers until an
        administrator suspends them.
      </p>
    </Card>
  );
}
