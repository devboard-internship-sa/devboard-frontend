'use client';

import { useQuery } from '@tanstack/react-query';
import * as fetchers from '../fetchers';

export function useProjectSummary(projectId: string) {
  return useQuery({
    queryKey: ['reports', 'summary', projectId],
    queryFn: () => fetchers.getProjectSummary(projectId),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useBurndownReport(projectId: string, sprintId: string) {
  return useQuery({
    queryKey: ['reports', 'burndown', projectId, sprintId],
    queryFn: () => fetchers.getBurndownReport(projectId, sprintId),
    enabled: !!projectId && !!sprintId,
    staleTime: 60_000,
  });
}

export function useVelocityReport(projectId: string, params: { limit?: number; offset?: number } = {}) {
  return useQuery({
    queryKey: ['reports', 'velocity', projectId, params],
    queryFn: () => fetchers.getVelocityReport(projectId, params),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}

export function useActivityReport(
  projectId: string,
  params: { since?: string; until?: string } = {},
) {
  return useQuery({
    queryKey: ['reports', 'activity', projectId, params],
    queryFn: () => fetchers.getActivityReport(projectId, params),
    enabled: !!projectId,
    staleTime: 60_000,
  });
}
