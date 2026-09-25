'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
import type { CreateLabelPayload, UpdateLabelPayload } from '../types';

export function useLabels(projectId: string, params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['labels', projectId, params],
    queryFn: () => fetchers.listLabels(projectId, params?.limit, params?.offset),
    enabled: !!projectId,
    placeholderData: keepPreviousData,
  });
}

export function useCreateLabel(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateLabelPayload) => fetchers.createLabel(projectId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['labels', projectId] });
      toast.success('Label created.');
    },
    onError: () => toast.error('Could not create label.'),
  });
}

export function useUpdateLabel(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ labelId, data }: { labelId: string; data: UpdateLabelPayload }) =>
      fetchers.updateLabel(labelId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['labels', projectId] });
      toast.success('Label updated.');
    },
    onError: () => toast.error('Could not update label.'),
  });
}

export function useDeleteLabel(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (labelId: string) => fetchers.deleteLabel(labelId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['labels', projectId] });
      toast.success('Label deleted.');
    },
    onError: () => toast.error('Could not delete label.'),
  });
}
