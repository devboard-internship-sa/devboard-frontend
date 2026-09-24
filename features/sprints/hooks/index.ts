'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { listSprints, startSprint, completeSprint } from '../fetchers';

export function useSprints(projectId: string) {
  return useQuery({
    queryKey: ['sprints', projectId],
    queryFn: () => listSprints(projectId),
    enabled: !!projectId,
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
