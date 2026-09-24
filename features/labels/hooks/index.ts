'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
import type { CreateLabelPayload, UpdateLabelPayload } from '../types';

export function useLabels(projectId: string) {
  return useQuery({
    queryKey: ['labels', projectId],
    queryFn: () => fetchers.listLabels(projectId),
    enabled: !!projectId,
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
