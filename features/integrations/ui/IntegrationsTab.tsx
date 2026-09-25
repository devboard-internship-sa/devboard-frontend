'use client';

import { useState } from 'react';
import { Plus, Loader2, Zap, Webhook } from 'lucide-react';
import {
  useChannels, useCreateChannel, useUpdateChannel, useDeleteChannel,
  useWebhooks, useCreateWebhook, useUpdateWebhook, useDeleteWebhook,
} from '../hooks';
import { ChannelCard } from './ChannelCard';
import { ChannelFormModal, type ChannelFormValues } from './ChannelFormModal';
import { InboundWebhookRow } from './InboundWebhookRow';
import { SecretRevealModal } from './SecretRevealModal';
import { WebhookCreateModal } from './WebhookCreateModal';
import { useProjectPermissions } from '@/features/permissions/hooks';
import type { Channel, InboundWebhook, WebhookProvider } from '../types';

interface Props { projectId: string }

export function IntegrationsTab({ projectId }: Props) {
  const { canEditProject, canDeleteProject } = useProjectPermissions(projectId);

  // ── Channels ──────────────────────────────────────────────────────────────
  const [channelModal, setChannelModal] = useState<'new' | Channel | null>(null);

  const { data: channelsData, isLoading: loadingChannels } = useChannels(projectId);
  const { mutate: createChannel, isPending: creatingChannel } = useCreateChannel(projectId);
  const { mutate: updateChannel, isPending: updatingChannel } = useUpdateChannel(projectId);
  const { mutate: deleteChannel }                             = useDeleteChannel(projectId);

  const channels = channelsData?.items ?? [];

  function submitChannel(values: ChannelFormValues) {
    const payload = {
      name:        values.name,
      provider:    values.provider,
      webhook_url: values.webhook_url || undefined,
      events:      values.events,
      is_active:   values.is_active,
    };

    if (channelModal === 'new') {
      createChannel(payload, { onSuccess: () => setChannelModal(null) });
    } else if (channelModal) {
      updateChannel(
        { channelId: channelModal.id, payload },
        { onSuccess: () => setChannelModal(null) },
      );
    }
  }

  function toggleChannel(c: Channel) {
    // webhook_url is masked in API responses — omit it to avoid failing URL validation
    updateChannel({
      channelId: c.id,
      payload: {
        name:      c.name,
        provider:  c.provider,
        events:    c.events,
        is_active: !c.is_active,
      },
    });
  }

  // ── Webhooks ──────────────────────────────────────────────────────────────
  const [createWebhookOpen, setCreateWebhookOpen] = useState(false);
  const [revealSecret, setRevealSecret]           = useState<InboundWebhook | null>(null);

  const { data: webhooksData, isLoading: loadingWebhooks } = useWebhooks(projectId);
  const { mutate: createWebhook, isPending: creatingWebhook } = useCreateWebhook(projectId);
  const { mutate: updateWebhook, isPending: updatingWebhook } = useUpdateWebhook(projectId);
  const { mutate: deleteWebhook }                             = useDeleteWebhook(projectId);

  const webhooks = webhooksData?.items ?? [];

  function handleCreateWebhook(provider: WebhookProvider) {
    createWebhook(
      { provider },
      {
        onSuccess: (wh) => {
          setCreateWebhookOpen(false);
          if (wh.secret_token) setRevealSecret(wh);
        },
      },
    );
  }

  return (
    <div className="flex flex-col gap-8">

      {/* ── Notification channels ───────────────────────────────────────────── */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap size={16} className="text-[#5B6AF0]" />
            <h2 className="text-[15px] font-semibold text-[#172B4D]">Notification channels</h2>
            {channels.length > 0 && (
              <span className="rounded-full bg-[#EEF0FD] px-2 py-0.5 text-[11px] font-semibold text-[#5B6AF0]">
                {channels.length}
              </span>
            )}
          </div>
          {canEditProject && (
            <button
              onClick={() => setChannelModal('new')}
              className="flex items-center gap-1.5 rounded border border-[#DFE1E6] px-3 py-1.5 text-[12px] font-medium text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
            >
              <Plus size={13} /> Add channel
            </button>
          )}
        </div>

        {loadingChannels ? (
          <div className="flex justify-center py-8">
            <Loader2 size={20} className="animate-spin text-[#5B6AF0]" />
          </div>
        ) : channels.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#DFE1E6] bg-white py-10 text-center">
            <p className="text-[13px] text-[#6B778C]">No notification channels yet.</p>
            {canEditProject && (
              <button
                onClick={() => setChannelModal('new')}
                className="mt-2 text-[12px] text-[#5B6AF0] hover:underline"
              >
                Add your first channel
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {channels.map(ch => (
              <ChannelCard
                key={ch.id}
                channel={ch}
                onEdit={(c) => setChannelModal(c)}
                onToggle={toggleChannel}
                onDelete={(id) => deleteChannel(id)}
                isUpdating={updatingChannel}
                canManage={canEditProject}
                canDelete={canDeleteProject}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── Inbound webhooks ────────────────────────────────────────────────── */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Webhook size={16} className="text-[#5B6AF0]" />
            <h2 className="text-[15px] font-semibold text-[#172B4D]">Inbound webhooks</h2>
            {webhooks.length > 0 && (
              <span className="rounded-full bg-[#EEF0FD] px-2 py-0.5 text-[11px] font-semibold text-[#5B6AF0]">
                {webhooks.length}
              </span>
            )}
          </div>
          {canEditProject && (
            <button
              onClick={() => setCreateWebhookOpen(true)}
              className="flex items-center gap-1.5 rounded bg-[#5B6AF0] px-3 py-1.5 text-[12px] font-medium text-white hover:bg-[#4A59DF] transition-colors"
            >
              <Plus size={13} /> New webhook
            </button>
          )}
        </div>

        {loadingWebhooks ? (
          <div className="flex justify-center py-8">
            <Loader2 size={20} className="animate-spin text-[#5B6AF0]" />
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-[#DFE1E6] bg-white">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
                  {['Provider', 'Webhook URL', 'Status', 'Created', 'Actions'].map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-[#6B778C]">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {webhooks.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-[13px] text-[#6B778C]">
                      No inbound webhooks yet.
                    </td>
                  </tr>
                ) : (
                  webhooks.map(wh => (
                    <InboundWebhookRow
                      key={wh.id}
                      webhook={wh}
                      onToggle={(w) => updateWebhook({ webhookId: w.id, payload: { is_active: !w.is_active } })}
                      onRotateSecret={(w) => updateWebhook(
                        { webhookId: w.id, payload: { regenerate_secret: true } },
                        { onSuccess: (updated) => { if (updated.secret_token) setRevealSecret(updated); } },
                      )}
                      onDelete={(id) => deleteWebhook(id)}
                      isUpdating={updatingWebhook}
                      canManage={canEditProject}
                      canDelete={canDeleteProject}
                    />
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* ── Modals ──────────────────────────────────────────────────────────── */}
      {channelModal !== null && (
        <ChannelFormModal
          channel={channelModal === 'new' ? null : channelModal}
          onSubmit={submitChannel}
          onClose={() => setChannelModal(null)}
          isPending={channelModal === 'new' ? creatingChannel : updatingChannel}
        />
      )}

      {createWebhookOpen && (
        <WebhookCreateModal
          onConfirm={handleCreateWebhook}
          onClose={() => setCreateWebhookOpen(false)}
          isPending={creatingWebhook}
        />
      )}

      {revealSecret && (
        <SecretRevealModal
          secret={revealSecret.secret_token!}
          webhookUrl={revealSecret.webhook_url}
          provider={revealSecret.provider}
          onClose={() => setRevealSecret(null)}
        />
      )}
    </div>
  );
}
