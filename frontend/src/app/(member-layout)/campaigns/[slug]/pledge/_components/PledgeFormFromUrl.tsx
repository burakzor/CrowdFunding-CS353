'use client';

import { useSearchParams } from 'next/navigation';

import type { CampaignDetail } from '@/app/(member-layout)/campaigns/_lib/types';

import PledgeForm from './PledgeForm';

interface PledgeFormFromUrlProps {
  detail: CampaignDetail;
}

/**
 * Reads the preselected tier from `?tier=` (the campaign page links here with it).
 * Render inside `<Suspense>`: search params are only known at request time.
 */
export default function PledgeFormFromUrl({ detail }: PledgeFormFromUrlProps) {
  const tierId = useSearchParams().get('tier');
  // `key` resets the form state when the tier in the URL changes.
  return <PledgeForm key={tierId ?? 'default'} detail={detail} tierId={tierId} />;
}
