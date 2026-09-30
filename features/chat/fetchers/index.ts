import { api } from '@/lib/axios';
import type { ChatRequest, ChatResponse } from '../types';

export async function sendChatMessage(
  projectId: string,
  message: string,
): Promise<ChatResponse> {
  const { data } = await api.post<ChatResponse>(
    `/projects/${projectId}/chat/`,
    { message } satisfies ChatRequest,
  );
  return data;
}
