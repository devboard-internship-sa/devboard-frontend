import { api } from '@/lib/axios';
import type {
  Channel, ChannelCreatePayload, ChannelUpdatePayload, PaginatedChannels,
  InboundWebhook, PaginatedWebhooks, WebhookCreatePayload, WebhookUpdatePayload,
} from '../types';

// ── Channels ────────────────────────────────────────────────────────────────

export async function listChannels(projectId: string): Promise<PaginatedChannels> {
  const res = await api.get<PaginatedChannels>(`/projects/${projectId}/channels/`);
  return res.data;
}

export async function createChannel(projectId: string, payload: ChannelCreatePayload): Promise<Channel> {
  const res = await api.post<Channel>(`/projects/${projectId}/channels/`, payload);
  return res.data;
}

export async function updateChannel(projectId: string, channelId: string, payload: ChannelUpdatePayload): Promise<Channel> {
  const res = await api.put<Channel>(`/projects/${projectId}/channels/${channelId}/`, payload);
  return res.data;
}

export async function deleteChannel(projectId: string, channelId: string): Promise<void> {
  await api.delete(`/projects/${projectId}/channels/${channelId}/`);
}

// ── Inbound webhooks ─────────────────────────────────────────────────────────

export async function listWebhooks(projectId: string): Promise<PaginatedWebhooks> {
  const res = await api.get<PaginatedWebhooks>(`/projects/${projectId}/webhooks/inbound/`);
  return res.data;
}

export async function createWebhook(projectId: string, payload: WebhookCreatePayload): Promise<InboundWebhook> {
  const res = await api.post<InboundWebhook>(`/projects/${projectId}/webhooks/inbound/`, payload);
  return res.data;
}

export async function updateWebhook(projectId: string, webhookId: string, payload: WebhookUpdatePayload): Promise<InboundWebhook> {
  const res = await api.put<InboundWebhook>(`/projects/${projectId}/webhooks/inbound/${webhookId}/`, payload);
  return res.data;
}

export async function deleteWebhook(projectId: string, webhookId: string): Promise<void> {
  await api.delete(`/projects/${projectId}/webhooks/inbound/${webhookId}/`);
}
