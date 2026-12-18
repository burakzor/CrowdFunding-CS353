import ButtonLink from '@/components/ui/ButtonLink';
import { formatCurrency } from '@/lib/format';

interface MobileBackBarProps {
  lowestPledge: number;
}

/** Phone-only bar fixed to the bottom of the screen: "Rewards from $15" and Back this campaign. */
export default function MobileBackBar({ lowestPledge }: MobileBackBarProps) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 border-t border-line bg-surface px-4 pt-3 pb-6 md:hidden">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-slate">Rewards from</span>
        <strong className="text-body-lg" translate="no">
          {formatCurrency(lowestPledge)}
        </strong>
      </div>
      <ButtonLink href="#rewards" size="lg" className="flex-1">
        Back this campaign
      </ButtonLink>
    </div>
  );
}
