import { api } from '@/lib/axios';
import type {
  DailySummaryItem,
  BurndownReport,
  PaginatedVelocityReport,
  ActivityReport,
} from '../types';

export async function getProjectSummary(projectId: string): Promise<DailySummaryItem[]> {
  const res = await api.get<DailySummaryItem[]>(`/projects/${projectId}/reports/summary/`);
  return res.data;
}

export async function getBurndownReport(
  projectId: string,
  sprintId: string,
): Promise<BurndownReport> {
  const res = await api.get<BurndownReport>(`/projects/${projectId}/reports/burndown/`, {
    params: { sprint_id: sprintId },
  });
  return res.data;
}

export async function getVelocityReport(
  projectId: string,
  params: { limit?: number; offset?: number } = {},
): Promise<PaginatedVelocityReport> {
  const res = await api.get<PaginatedVelocityReport>(`/projects/${projectId}/reports/velocity/`, {
    params,
  });
  return res.data;
}

export async function getActivityReport(
  projectId: string,
  params: { since?: string; until?: string } = {},
): Promise<ActivityReport> {
  const res = await api.get<ActivityReport>(`/projects/${projectId}/reports/activity/`, {
    params,
  });
  return res.data;
}
