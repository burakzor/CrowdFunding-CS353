'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getMe,
  login,
  logout,
  register,
  updateAddress,
  updateBio,
  updateProfile,
} from '@/lib/auth/api';
import { queryKeys } from '@/lib/http/query-keys';

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me.all,
    queryFn: getMe,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me.all, user);
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me.all, user);
      queryClient.invalidateQueries({ queryKey: queryKeys.wallet.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.notifications.all });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.me.all, null);
      queryClient.removeQueries({ queryKey: queryKeys.wallet.all });
      queryClient.removeQueries({ queryKey: queryKeys.notifications.all });
      queryClient.removeQueries({ queryKey: queryKeys.pledges.all });
      queryClient.removeQueries({ queryKey: queryKeys.admin.reviewQueue });
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProfile,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me.all, user);
    },
  });
}

export function useUpdateAddress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAddress,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me.all, user);
    },
  });
}

export function useUpdateBio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBio,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.me.all, user);
    },
  });
}
