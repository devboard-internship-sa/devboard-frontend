import { api } from '@/lib/axios';
import type { UpdateUserPayload, UserDetail } from '../types';

export async function getUser(userId: string): Promise<UserDetail> {
  const res = await api.get<UserDetail>(`/users/${userId}/`);
  return res.data;
}

export async function updateUser(userId: string, data: UpdateUserPayload): Promise<UserDetail> {
  const res = await api.put<UserDetail>(`/users/${userId}/`, data);
  return res.data;
}

export async function deleteUser(userId: string): Promise<void> {
  await api.delete(`/users/${userId}/`);
}
