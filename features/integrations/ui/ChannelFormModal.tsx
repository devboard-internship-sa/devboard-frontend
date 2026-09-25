'use client';

import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import type { Channel, ChannelEvent, ChannelProvider } from '../types';
import { CHANNEL_PROVIDERS, CHANNEL_EVENTS } from './constants';

const schema = z.object({
  name:        z.string().min(6, 'Name must be at least 6 characters'),
  provider:    z.enum(['discord', 'slack']),
  webhook_url: z.string().url('Enter a valid URL').or(z.literal('')).optional(),
  events:      z.array(z.enum(['sprint.started', 'sprint.completed', 'ticket.assigned'])),
  is_active:   z.boolean(),
});
export type ChannelFormValues = z.infer<typeof schema>;

interface Props {
  channel?: Channel | null;
  onSubmit: (values: ChannelFormValues) => void;
  onClose: () => void;
  isPending: boolean;
}

export function ChannelFormModal({ channel, onSubmit, onClose, isPending }: Props) {
  const { control, handleSubmit, reset, formState: { errors } } = useForm<ChannelFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name:        channel?.name ?? '',
      provider:    (channel?.provider as ChannelProvider) ?? 'discord',
      webhook_url: channel?.webhook_url ?? '',
      events:      (channel?.events as ChannelEvent[]) ?? [],
      is_active:   channel?.is_active ?? true,
    },
  });

  useEffect(() => {
    if (channel) {
      reset({
        name:        channel.name,
        provider:    channel.provider as ChannelProvider,
        webhook_url: channel.webhook_url ?? '',
        events:      channel.events as ChannelEvent[],
        is_active:   channel.is_active,
      });
    }
  }, [channel, reset]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DFE1E6] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#172B4D]">
            {channel ? 'Edit channel' : 'Add notification channel'}
          </h2>
          <button onClick={onClose} className="rounded p-1 text-[#6B778C] hover:bg-[#F4F5F7]">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4 p-5">
          {/* Name */}
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#172B4D]">
              Name <span className="text-red-500">*</span>
            </label>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  placeholder="e.g. Engineering alerts"
                  className="w-full rounded border border-[#DFE1E6] px-3 py-2 text-[13px] text-[#172B4D] outline-none focus:border-[#5B6AF0]"
                />
              )}
            />
            {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name.message}</p>}
          </div>

          {/* Provider */}
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#172B4D]">Provider</label>
            <Controller
              name="provider"
              control={control}
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-3">
                  {CHANNEL_PROVIDERS.map(p => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => field.onChange(p.value)}
                      className={[
                        'flex items-center justify-center gap-2 rounded-lg border-2 py-2.5 text-[13px] font-medium transition-colors',
                        field.value === p.value
                          ? 'border-[#5B6AF0] bg-[#EEF0FD] text-[#5B6AF0]'
                          : 'border-[#DFE1E6] text-[#6B778C] hover:border-[#5B6AF0]',
                      ].join(' ')}
                    >
                      <span className="text-xl">{p.icon}</span>
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            />
          </div>

          {/* Webhook URL */}
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[#172B4D]">Webhook URL</label>
            <Controller
              name="webhook_url"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  placeholder="https://hooks.example.com/…"
                  className="w-full rounded border border-[#DFE1E6] px-3 py-2 text-[13px] text-[#172B4D] outline-none focus:border-[#5B6AF0]"
                />
              )}
            />
            {errors.webhook_url && <p className="mt-1 text-[11px] text-red-500">{errors.webhook_url.message}</p>}
          </div>

          {/* Events */}
          <div>
            <label className="mb-2 block text-[12px] font-medium text-[#172B4D]">Notify on</label>
            <Controller
              name="events"
              control={control}
              render={({ field }) => (
                <div className="flex flex-col gap-2">
                  {CHANNEL_EVENTS.map(e => (
                    <label key={e.value} className="flex cursor-pointer items-center gap-2.5">
                      <input
                        type="checkbox"
                        checked={field.value.includes(e.value)}
                        onChange={ev => {
                          const next = ev.target.checked
                            ? [...field.value, e.value]
                            : field.value.filter(v => v !== e.value);
                          field.onChange(next);
                        }}
                        className="h-3.5 w-3.5 rounded border-[#DFE1E6] accent-[#5B6AF0]"
                      />
                      <span className="text-[13px] text-[#172B4D]">{e.label}</span>
                    </label>
                  ))}
                </div>
              )}
            />
          </div>

          {/* Active toggle */}
          <Controller
            name="is_active"
            control={control}
            render={({ field }) => (
              <label className="flex cursor-pointer items-center gap-3">
                <button
                  type="button"
                  onClick={() => field.onChange(!field.value)}
                  className={[
                    'flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 transition-colors',
                    field.value ? 'bg-[#5B6AF0]' : 'bg-[#DFE1E6]',
                  ].join(' ')}
                >
                  <span className={[
                    'h-4 w-4 rounded-full bg-white shadow transition-transform',
                    field.value ? 'translate-x-4' : 'translate-x-0',
                  ].join(' ')} />
                </button>
                <span className="text-[13px] font-medium text-[#172B4D]">
                  {field.value ? 'Active' : 'Inactive'}
                </span>
              </label>
            )}
          />

          {/* Footer */}
          <div className="flex justify-end gap-2 border-t border-[#DFE1E6] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-[#DFE1E6] px-4 py-2 text-[13px] font-medium text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded bg-[#5B6AF0] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
            >
              {isPending ? 'Saving…' : channel ? 'Save changes' : 'Add channel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
