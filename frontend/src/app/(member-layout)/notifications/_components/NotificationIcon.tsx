import { cn } from '@/lib/cn';

import type { NotificationKind } from '../_lib/types';

interface NotificationIconProps {
  kind: NotificationKind;
}

const TILE: Record<NotificationKind, string> = {
  launch: 'bg-primary-tint text-primary',
  reminder: 'bg-amber-tint text-amber-text',
  goal: 'bg-primary-tint text-primary',
  wallet: 'bg-info-tint text-info',
  team: 'bg-info-tint text-info',
  alert: 'bg-danger-tint text-danger',
};

const PATHS: Record<NotificationKind, string[]> = {
  launch: [
    'M12 15l-3-3c1.5-4 4.5-7.5 10-8.5-1 5.5-4.5 8.5-8.5 10ZM9 12H5l2-3h4M12 15v4l3-2v-4M6 17c-1.5.5-2 2.5-2 3 .5 0 2.5-.5 3-2',
  ],
  reminder: ['M12 9v4l2.5 2M5 3 2 6M19 3l3 3'],
  goal: ['M8 12.5l2.8 2.8L16 9.5'],
  wallet: ['M3 7a2 2 0 0 1 2-2h13v4'],
  team: ['M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M21 19v-1a4 4 0 0 0-3-3.87M15 4.13a4 4 0 0 1 0 7.75'],
  alert: ['M12 8v4.5M12 16h.01'],
};

/** 44px tinted tile with the kind's line icon (rocket, alarm clock, check circle, wallet, people, alert). */
export default function NotificationIcon({ kind }: NotificationIconProps) {
  return (
    <span aria-hidden="true" className={cn('flex size-11 flex-none items-center justify-center rounded-xl', TILE[kind])}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'reminder' ? <circle cx="12" cy="13" r="8" /> : null}
        {kind === 'goal' || kind === 'alert' ? <circle cx="12" cy="12" r="9" /> : null}
        {kind === 'team' ? <circle cx="9.5" cy="7.5" r="3.5" /> : null}
        {kind === 'wallet' ? <rect x="3" y="7" width="18" height="13" rx="2" /> : null}
        {kind === 'wallet' ? <circle cx="16.5" cy="13.5" r="1.3" /> : null}
        {PATHS[kind].map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </span>
  );
}
