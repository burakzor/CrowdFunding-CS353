import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { formatCurrencyCents } from '@/lib/format';

interface ConfirmActionProps {
  enabled: boolean;
  total: number;
  successHref: string;
}

/** "Confirm pledge · $110.00", or a disabled button while a pledge check fails. */
export default function ConfirmAction({ enabled, total, successHref }: ConfirmActionProps) {
  return enabled ? (
    <ButtonLink key="confirm" href={successHref} variant="primary" size="xl" className="w-full">
      {`Confirm pledge · ${formatCurrencyCents(total)}`}
    </ButtonLink>
  ) : (
    <Button key="blocked" disabled size="xl" className="w-full">
      Resolve the checks above
    </Button>
  );
}
