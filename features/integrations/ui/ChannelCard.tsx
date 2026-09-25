'use client';

import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import type { Channel } from '../types';
import { CHANNEL_PROVIDERS, CHANNEL_EVENTS } from './constants';

interface Props {
  channel: Channel;
  onEdit: (channel: Channel) => void;
  onToggle: (channel: Channel) => void;
  onDelete: (id: string) => void;
  isUpdating: boolean;
  canManage?: boolean;
  canDelete?: boolean;
}

export function ChannelCard({ channel, onEdit, onToggle, onDelete, isUpdating, canManage = true, canDelete = true }: Props) {
  const [confirmDel, setConfirmDel] = useState(false);
  const meta = CHANNEL_PROVIDERS.find(p => p.value === channel.provider)
    ?? { icon: '🔗', label: channel.provider };

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-[#DFE1E6] bg-white p-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <span className="text-2xl">{meta.icon}</span>
        <div className="flex-1 min-w-0">
          <span className="block truncate text-[14px] font-semibold text-[#172B4D]">{channel.name}</span>
          <p className="mt-0.5 text-[12px] text-[#6B778C]">{meta.label}</p>
        </div>
        <span className={[
          'shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold',
          channel.is_active ? 'bg-[#E3FCEF] text-[#006644]' : 'bg-[#F4F5F7] text-[#6B778C]',
        ].join(' ')}>
          {channel.is_active ? 'Active' : 'Paused'}
        </span>
      </div>

      {/* Events */}
      {channel.events.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {channel.events.map(e => {
            const label = CHANNEL_EVENTS.find(ce => ce.value === e)?.label ?? e;
            return (
              <span key={e} className="rounded bg-[#DEEBFF] px-2 py-0.5 text-[10px] font-medium text-[#0052CC]">
                {label}
              </span>
            );
          })}
        </div>
      )}

      {/* Footer: toggle switch + actions */}
      {canManage && (
        <div className="flex items-center justify-between border-t border-[#F4F5F7] pt-3">
          {/* Toggle switch */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggle(channel)}
              disabled={isUpdating}
              className={[
                'flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 transition-colors disabled:opacity-60',
                channel.is_active ? 'bg-[#5B6AF0]' : 'bg-[#DFE1E6]',
              ].join(' ')}
              title={channel.is_active ? 'Disable' : 'Enable'}
            >
              <span className={[
                'h-4 w-4 rounded-full bg-white shadow transition-transform',
                channel.is_active ? 'translate-x-4' : 'translate-x-0',
              ].join(' ')} />
            </button>
            <span className="text-[11px] text-[#6B778C]">{channel.is_active ? 'Enabled' : 'Disabled'}</span>
          </div>

          {/* Edit + Delete */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(channel)}
              className="flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#5B6AF0] hover:bg-[#EEF0FD] transition-colors"
            >
              <Pencil size={11} /> Edit
            </button>

            {canDelete && (
              confirmDel ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { onDelete(channel.id); setConfirmDel(false); }}
                    className="rounded bg-[#BF2600] px-2 py-0.5 text-[10px] font-medium text-white hover:bg-[#a52200] transition-colors"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmDel(false)}
                    className="rounded border border-[#DFE1E6] px-2 py-0.5 text-[10px] text-[#6B778C] hover:bg-[#F4F5F7]"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDel(true)}
                  className="rounded p-1 text-[#6B778C] hover:bg-[#FFEBE6] hover:text-[#BF2600] transition-colors"
                >
                  <Trash2 size={13} />
                </button>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
