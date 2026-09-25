'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import type { WebhookProvider } from '../types';
import { WEBHOOK_PROVIDERS } from './constants';

interface Props {
  onConfirm: (provider: WebhookProvider) => void;
  onClose: () => void;
  isPending: boolean;
}

export function WebhookCreateModal({ onConfirm, onClose, isPending }: Props) {
  const [provider, setProvider] = useState<WebhookProvider>('github');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DFE1E6] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#172B4D]">Create inbound webhook</h2>
          <button onClick={onClose} className="rounded p-1 text-[#6B778C] hover:bg-[#F4F5F7]">
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#172B4D]">Provider</label>
            <div className="grid grid-cols-2 gap-3">
              {WEBHOOK_PROVIDERS.map(p => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setProvider(p.value)}
                  className={[
                    'flex items-center justify-center gap-2 rounded-lg border-2 py-3 text-[13px] font-medium transition-colors',
                    provider === p.value
                      ? 'border-[#5B6AF0] bg-[#EEF0FD] text-[#5B6AF0]'
                      : 'border-[#DFE1E6] text-[#6B778C] hover:border-[#5B6AF0]',
                  ].join(' ')}
                >
                  <span className="text-lg">{p.icon}</span>
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-[11px] text-[#6B778C]">
            A secret token will be generated. Copy it immediately — it won't be shown again.
          </p>

          <div className="flex justify-end gap-2 border-t border-[#DFE1E6] pt-3">
            <button
              onClick={onClose}
              className="rounded border border-[#DFE1E6] px-4 py-2 text-[13px] font-medium text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(provider)}
              disabled={isPending}
              className="rounded bg-[#5B6AF0] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
            >
              {isPending ? 'Creating…' : 'Create webhook'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
