import { api } from '@/lib/axios';
import type { Notification, PaginatedNotifications, UnreadCount } from '../types';

export async function listNotifications(
  userId: string,
  params?: { is_read?: boolean; limit?: number; offset?: number },
): Promise<PaginatedNotifications> {
  const res = await api.get<PaginatedNotifications>(`/users/${userId}/notifications/`, { params });
  return res.data;
}

export async function getUnreadCount(userId: string): Promise<UnreadCount> {
  const res = await api.get<UnreadCount>(`/users/${userId}/notifications/unread-count/`);
  return res.data;
}

export async function markRead(userId: string, notificationId: string): Promise<Notification> {
  const res = await api.put<Notification>(`/users/${userId}/notifications/${notificationId}/read/`);
  return res.data;
}

export async function markAllRead(userId: string): Promise<{ updated_count: number }> {
  const res = await api.put<{ updated_count: number }>(`/users/${userId}/notifications/read-all/`);
  return res.data;
}
