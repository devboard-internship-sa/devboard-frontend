import { api } from '@/lib/axios';
import type { Comment, PaginatedComments } from '../types';

export async function listComments(
  ticketId: string,
  params?: { limit?: number; offset?: number },
): Promise<PaginatedComments> {
  const res = await api.get<PaginatedComments>(`/tickets/${ticketId}/comments/`, {
    params: { limit: 100, ...params },
  });
  return res.data;
}

export async function createComment(ticketId: string, content: string): Promise<Comment> {
  const res = await api.post<Comment>(`/tickets/${ticketId}/comments/`, { content });
  return res.data;
}

export async function updateComment(commentId: string, content: string): Promise<Comment> {
  const res = await api.put<Comment>(`/comments/${commentId}/`, { content });
  return res.data;
}

export async function deleteComment(commentId: string): Promise<void> {
  await api.delete(`/comments/${commentId}/`);
}
