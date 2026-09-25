'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as fetchers from '../fetchers';

const KEYS = {
  list:   (userId: string) => ['notifications', userId] as const,
  unread: (userId: string) => ['notifications-unread', userId] as const,
};

export function useNotifications(userId: string, params?: { is_read?: boolean; limit?: number; offset?: number }) {
  return useQuery({
    queryKey: [...KEYS.list(userId), params],
    queryFn:  () => fetchers.listNotifications(userId, { limit: 20, ...params }),
    enabled:  !!userId,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

export function useUnreadCount(userId: string) {
  return useQuery({
    queryKey:       KEYS.unread(userId),
    queryFn:        () => fetchers.getUnreadCount(userId),
    enabled:        !!userId,
    refetchInterval: 60_000,
    staleTime:      30_000,
  });
}

export function useMarkRead(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (notifId: string) => fetchers.markRead(userId, notifId),
    onMutate: async (notifId) => {
      await qc.cancelQueries({ queryKey: KEYS.list(userId) });
      await qc.cancelQueries({ queryKey: KEYS.unread(userId) });

      // Optimistically flip is_read on all cached list variants
      qc.setQueriesData<import('../types').PaginatedNotifications>(
        { queryKey: KEYS.list(userId) },
        (old) => old
          ? { ...old, items: old.items.map(n => n.id === notifId ? { ...n, is_read: true } : n) }
          : old,
      );

      // Decrement unread badge
      qc.setQueryData<import('../types').UnreadCount>(
        KEYS.unread(userId),
        (old) => old ? { unread_count: Math.max(0, old.unread_count - 1) } : old,
      );
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: KEYS.list(userId) });
      qc.invalidateQueries({ queryKey: KEYS.unread(userId) });
    },
  });
}

export function useMarkAllRead(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => fetchers.markAllRead(userId),
    onMutate: async () => {
      await qc.cancelQueries({ queryKey: KEYS.list(userId) });
      await qc.cancelQueries({ queryKey: KEYS.unread(userId) });

      // Optimistically mark every notification as read across all cached list variants
      qc.setQueriesData<import('../types').PaginatedNotifications>(
        { queryKey: KEYS.list(userId) },
        (old) => old
          ? { ...old, items: old.items.map(n => ({ ...n, is_read: true })) }
          : old,
      );

      // Zero out the unread badge immediately
      qc.setQueryData<import('../types').UnreadCount>(
        KEYS.unread(userId),
        { unread_count: 0 },
      );
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: KEYS.list(userId) });
      qc.invalidateQueries({ queryKey: KEYS.unread(userId) });
    },
  });
}
