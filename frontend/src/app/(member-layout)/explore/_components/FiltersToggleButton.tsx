import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

import { FILTER_PANEL_ID } from '../_lib/constants';

interface FiltersToggleButtonProps {
  open: boolean;
  activeCount: number;
  onToggle: () => void;
}

/** Phone "Filters" button that shows or hides the filter panel, with the active-filter count. */
export default function FiltersToggleButton({ open, activeCount, onToggle }: FiltersToggleButtonProps) {
  return (
    <Button
      variant="secondary"
      aria-expanded={open}
      aria-controls={FILTER_PANEL_ID}
      onClick={onToggle}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M4 6h16M7 12h10M10 18h4" />
      </svg>
      <span>Filters</span>
      {activeCount > 0 ? (
        <Badge tone="solid">
          {String(activeCount)}
        </Badge>
      ) : null}
    </Button>
  );
}
