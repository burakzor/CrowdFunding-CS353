import type { RegionCode } from '@/app/(member-layout)/campaigns/_lib/types';

/** Region preselected on the pledge form (the viewer ships to Türkiye in the design). */
export const DEFAULT_REGION: RegionCode = 'tr';

/** Extra support prefilled above the minimum; reproduces the design's $110 = $89 + $8 + $13. */
export const DEFAULT_EXTRA_SUPPORT = 13;

/** Quick-add buttons under the amount field. */
export const QUICK_ADD_AMOUNTS = [10, 25, 50] as const;

/** Pledge steps; the form is step 2. */
export const PLEDGE_STEPS = ['Reward', 'Shipping & amount', 'Confirm'] as const;
export const CURRENT_STEP_INDEX = 1;
