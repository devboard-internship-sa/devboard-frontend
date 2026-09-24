import { api } from '@/lib/axios';
import type { CreateLabelPayload, Label, PaginatedLabels, UpdateLabelPayload } from '../types';

export async function listLabels(projectId: string, limit = 100, offset = 0): Promise<PaginatedLabels> {
  const res = await api.get<PaginatedLabels>(`/projects/${projectId}/labels/`, { params: { limit, offset } });
  return res.data;
}

export async function createLabel(projectId: string, data: CreateLabelPayload): Promise<Label> {
  const res = await api.post<Label>(`/projects/${projectId}/labels/`, data);
  return res.data;
}

export async function updateLabel(labelId: string, data: UpdateLabelPayload): Promise<Label> {
  const res = await api.put<Label>(`/labels/${labelId}/`, data);
  return res.data;
}

export async function deleteLabel(labelId: string): Promise<void> {
  await api.delete(`/labels/${labelId}/`);
}
