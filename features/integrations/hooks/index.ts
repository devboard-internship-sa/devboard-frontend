'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
import type { ChannelCreatePayload, ChannelUpdatePayload, WebhookCreatePayload, WebhookUpdatePayload } from '../types';

const KEYS = {
  channels: (projectId: string) => ['channels', projectId] as const,
  webhooks: (projectId: string) => ['inbound-webhooks', projectId] as const,
};

// ── Channels ────────────────────────────────────────────────────────────────

export function useChannels(projectId: string) {
  return useQuery({
    queryKey: KEYS.channels(projectId),
    queryFn:  () => fetchers.listChannels(projectId),
    enabled:  !!projectId,
    staleTime: 60_000,
  });
}

export function useCreateChannel(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChannelCreatePayload) => fetchers.createChannel(projectId, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.channels(projectId) });
      toast.success('Channel created.');
    },
    onError: () => toast.error('Failed to create channel.'),
  });
}

export function useUpdateChannel(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ channelId, payload }: { channelId: string; payload: ChannelUpdatePayload }) =>
      fetchers.updateChannel(projectId, channelId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.channels(projectId) }),
    onError: () => toast.error('Failed to update channel.'),
  });
}

export function useDeleteChannel(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (channelId: string) => fetchers.deleteChannel(projectId, channelId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.channels(projectId) });
      toast.success('Channel deleted.');
    },
    onError: () => toast.error('Failed to delete channel.'),
  });
}

// ── Inbound webhooks ─────────────────────────────────────────────────────────

export function useWebhooks(projectId: string) {
  return useQuery({
    queryKey: KEYS.webhooks(projectId),
    queryFn:  () => fetchers.listWebhooks(projectId),
    enabled:  !!projectId,
    staleTime: 60_000,
  });
}

export function useCreateWebhook(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: WebhookCreatePayload) => fetchers.createWebhook(projectId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.webhooks(projectId) }),
    onError: () => toast.error('Failed to create webhook.'),
  });
}

export function useUpdateWebhook(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ webhookId, payload }: { webhookId: string; payload: WebhookUpdatePayload }) =>
      fetchers.updateWebhook(projectId, webhookId, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.webhooks(projectId) }),
    onError: () => toast.error('Failed to update webhook.'),
  });
}

export function useDeleteWebhook(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (webhookId: string) => fetchers.deleteWebhook(projectId, webhookId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.webhooks(projectId) });
      toast.success('Webhook deleted.');
    },
    onError: () => toast.error('Failed to delete webhook.'),
  });
}
