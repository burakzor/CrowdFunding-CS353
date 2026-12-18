import { cn } from '@/lib/cn';

import type { LoginRole, LoginRoleOption } from '../_lib/constants';

interface RoleTabsProps {
  roles: LoginRoleOption[];
  selected: LoginRole;
  onSelect: (role: LoginRole) => void;
}

/** Member / Administrator segmented control. */
export default function RoleTabs({ roles, selected, onSelect }: RoleTabsProps) {
  return (
    <div role="tablist" aria-label="Account type" className="grid grid-cols-2 gap-1 rounded-xl bg-segment p-1">
      {roles.map((role) => {
        const active = role.id === selected;
        return (
          <button
            key={role.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(role.id)}
            className={cn(
              'flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border-0 text-ui font-semibold',
              active ? 'bg-surface text-ink shadow-segment' : 'bg-transparent text-slate',
            )}
          >
            {role.label}
          </button>
        );
      })}
    </div>
  );
}
