'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchFollowing } from '../api';

export function useFollowing() {
  return useQuery({ queryKey: queryKeys.me.following, queryFn: fetchFollowing });
}
