import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';

import { ROLE_TONE } from '../_lib/constants';
import type { AccountStatus, PlatformUser } from '../_lib/types';
import UserStatusSelect from './UserStatusSelect';

interface UsersTableProps {
  users: PlatformUser[];
  currentAdminId?: number | null;
  updatingUserId?: number | null;
  onStatusChange: (userId: number, status: AccountStatus) => void;
}

export default function UsersTable({ users, currentAdminId, updatingUserId, onStatusChange }: UsersTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table className="min-w-215">
        <thead>
          <tr>
            <TableHeaderCell>User</TableHeaderCell>
            <TableHeaderCell>Email</TableHeaderCell>
            <TableHeaderCell>Roles</TableHeaderCell>
            <TableHeaderCell>Registered</TableHeaderCell>
            <TableHeaderCell>Account status</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const numericId = Number(user.id);
            const isSelf = currentAdminId !== undefined && currentAdminId !== null && numericId === currentAdminId;
            const isUpdating = updatingUserId === numericId;
            return (
              <tr key={user.id}>
                <TableCell>
                  <div className="flex flex-col">
                    <strong>{user.name}</strong>
                    <span className="text-meta text-slate">{`@${user.handle}`}</span>
                  </div>
                </TableCell>
                <TableCell className="text-body">{user.email}</TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {user.roles.map((role) => (
                      <Badge key={role} tone={ROLE_TONE[role]} shape="tag">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </TableCell>
                <TableCell className="text-body">{user.registeredOn}</TableCell>
                <TableCell>
                  <UserStatusSelect
                    id={`user-status-${user.id}`}
                    userName={user.name}
                    status={user.status}
                    disabled={isSelf || isUpdating}
                    onChange={(status) => onStatusChange(numericId, status)}
                  />
                </TableCell>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}
