import { api } from '@/lib/axios';
import type { PaginatedSprints } from '../types';

export async function listSprints(projectId: string): Promise<PaginatedSprints> {
  const res = await api.get<PaginatedSprints>(`/projects/${projectId}/sprints/`, {
    params: { limit: 100 },
  });
  return res.data;
}

export async function startSprint(sprintId: string): Promise<void> {
  await api.post(`/sprints/${sprintId}/start/`);
}

export async function completeSprint(sprintId: string): Promise<void> {
  await api.post(`/sprints/${sprintId}/complete/`);
}
