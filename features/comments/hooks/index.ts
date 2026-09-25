'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';

const KEY = (ticketId: string) => ['comments', ticketId] as const;

export function useComments(ticketId: string, params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: [...KEY(ticketId), params],
    queryFn: () => fetchers.listComments(ticketId, params),
    enabled: !!ticketId,
    placeholderData: keepPreviousData,
  });
}

export function useCreateComment(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => fetchers.createComment(ticketId, content),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY(ticketId) });
    },
    onError: () => toast.error('Could not post comment.'),
  });
}

export function useUpdateComment(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ commentId, content }: { commentId: string; content: string }) =>
      fetchers.updateComment(commentId, content),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY(ticketId) });
    },
    onError: () => toast.error('Could not update comment.'),
  });
}

export function useDeleteComment(ticketId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => fetchers.deleteComment(commentId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY(ticketId) });
    },
    onError: () => toast.error('Could not delete comment.'),
  });
}
