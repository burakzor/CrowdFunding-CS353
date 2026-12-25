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
      queryClient.clear();
      queryClient.setQueryData(queryKeys.me.all, user);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: register,
    onSuccess: (user) => {
      queryClient.clear();
      queryClient.setQueryData(queryKeys.me.all, user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(queryKeys.me.all, null);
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
