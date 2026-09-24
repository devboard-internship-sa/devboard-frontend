'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
import type { UpdateUserPayload } from '../types';

export function useUser(userId: string) {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: () => fetchers.getUser(userId),
    enabled: !!userId,
  });
}

export function useUpdateUser(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateUserPayload) => fetchers.updateUser(userId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user', userId] });
      toast.success('Profile updated.');
    },
    onError: () => toast.error('Could not save changes.'),
  });
}

export function useDeleteUser(userId: string) {
  return useMutation({
    mutationFn: () => fetchers.deleteUser(userId),
    onSuccess: () => {
      if (typeof window !== 'undefined') window.location.href = '/login';
    },
    onError: () => toast.error('Could not delete account.'),
  });
}
