import { api } from '@/lib/axios';
import type { CreateSprintPayload, PaginatedSprints, Sprint, UpdateSprintPayload } from '../types';

export async function listSprints(
  projectId: string,
  params?: { limit?: number; offset?: number },
): Promise<PaginatedSprints> {
  const res = await api.get<PaginatedSprints>(`/projects/${projectId}/sprints/`, {
    params: { limit: 100, ...params },
  });
  return res.data;
}

export async function getSprint(sprintId: string): Promise<Sprint> {
  const res = await api.get<Sprint>(`/sprints/${sprintId}/`);
  return res.data;
}

export async function createSprint(projectId: string, data: CreateSprintPayload): Promise<{ sprint_id: string }> {
  const res = await api.post<{ sprint_id: string }>(`/projects/${projectId}/sprints/`, data);
  return res.data;
}

export async function updateSprint(sprintId: string, data: UpdateSprintPayload): Promise<void> {
  await api.put(`/sprints/${sprintId}/`, data);
}

export async function deleteSprint(sprintId: string): Promise<void> {
  await api.delete(`/sprints/${sprintId}/`);
}

export async function startSprint(sprintId: string): Promise<void> {
  await api.post(`/sprints/${sprintId}/start/`);
}

export async function completeSprint(sprintId: string): Promise<void> {
  await api.post(`/sprints/${sprintId}/complete/`);
}
