import { api } from '@/lib/axios';
import type { PaginatedSprints } from '../types';

export async function listSprints(projectId: string): Promise<PaginatedSprints> {
  const res = await api.get<PaginatedSprints>(`/projects/${projectId}/sprints/`, {
    params: { limit: 100 },
  });
  return res.data;
}
