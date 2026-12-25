import type { ConfirmState } from '../_lib/types';
import ConfirmAction from './ConfirmAction';

interface MobileConfirmBarProps {
  state: ConfirmState;
  total: number | null;
  deadline: string;
  onConfirm: () => void;
}

/** Phone-only sticky footer with the confirm action. */
export default function MobileConfirmBar({ state, total, deadline, onConfirm }: MobileConfirmBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 border-t border-line bg-surface px-4 pt-3 pb-6 md:hidden">
      <ConfirmAction state={state} total={total} onConfirm={onConfirm} />
      <span className="text-center text-xs text-slate">
        {`Held now, collected only if the goal is met by ${deadline}.`}
      </span>
    </div>
  );
}
