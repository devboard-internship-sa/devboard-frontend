import { api } from '@/lib/axios';
import type { PaginatedActivityFeed, PaginatedTicketActivity } from '../types';

export async function listProjectActivity(
  projectId: string,
  params: { limit?: number; skip?: number } = {},
): Promise<PaginatedActivityFeed> {
  const res = await api.get<PaginatedActivityFeed>(
    `/projects/${projectId}/analytics/`,
    { params },
  );
  return res.data;
}

export async function listTicketActivity(
  ticketId: string,
  params: { limit?: number; skip?: number } = {},
): Promise<PaginatedTicketActivity> {
  const res = await api.get<PaginatedTicketActivity>(
    `/tickets/${ticketId}/analytics/`,
    { params },
  );
  return res.data;
}
