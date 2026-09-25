'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  listSprints, getSprint, createSprint, updateSprint, deleteSprint,
  startSprint, completeSprint,
} from '../fetchers';
import type { CreateSprintPayload, UpdateSprintPayload } from '../types';

export function useSprints(projectId: string, params?: { limit?: number; offset?: number }) {
  return useQuery({
    queryKey: ['sprints', projectId, params],
    queryFn: () => listSprints(projectId, params),
    enabled: !!projectId,
    placeholderData: keepPreviousData,
  });
}

export function useSprint(sprintId: string) {
  return useQuery({
    queryKey: ['sprints', 'detail', sprintId],
    queryFn: () => getSprint(sprintId),
    enabled: !!sprintId,
  });
}

export function useCreateSprint(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateSprintPayload) => createSprint(projectId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sprints', projectId] });
      toast.success('Sprint created.');
    },
    onError: () => toast.error('Could not create sprint.'),
  });
}

export function useUpdateSprint(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sprintId, data }: { sprintId: string; data: UpdateSprintPayload }) =>
      updateSprint(sprintId, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sprints', projectId] });
      toast.success('Sprint updated.');
    },
    onError: () => toast.error('Could not update sprint.'),
  });
}

export function useDeleteSprint(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sprintId: string) => deleteSprint(sprintId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sprints', projectId] });
      qc.invalidateQueries({ queryKey: ['tickets', 'backlog', projectId] });
      qc.invalidateQueries({ queryKey: ['tickets', 'project', projectId] });
      toast.success('Sprint deleted. Tickets moved to backlog.');
    },
    onError: () => toast.error('Could not delete sprint.'),
  });
}

export function useStartSprint(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sprintId: string) => startSprint(sprintId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sprints', projectId] });
      qc.invalidateQueries({ queryKey: ['tickets', 'board', projectId] });
      toast.success('Sprint started.');
    },
    onError: () => toast.error('Could not start sprint.'),
  });
}

export function useCompleteSprint(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sprintId: string) => completeSprint(sprintId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sprints', projectId] });
      qc.invalidateQueries({ queryKey: ['tickets', 'board', projectId] });
      qc.invalidateQueries({ queryKey: ['tickets', 'backlog', projectId] });
      qc.invalidateQueries({ queryKey: ['tickets', 'project', projectId] });
      toast.success('Sprint completed. Unfinished tickets moved to backlog.');
    },
    onError: () => toast.error('Could not complete sprint.'),
  });
}
