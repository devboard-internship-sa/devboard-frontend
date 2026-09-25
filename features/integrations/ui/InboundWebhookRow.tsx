'use client';

import { useState } from 'react';
import { Copy, Check, RefreshCw, Trash2 } from 'lucide-react';
import type { InboundWebhook } from '../types';

const PROVIDER_ICON: Record<string, string> = {
  github: '🐙',
  gitlab: '🦊',
};

interface Props {
  webhook: InboundWebhook;
  onToggle: (wh: InboundWebhook) => void;
  onRotateSecret: (wh: InboundWebhook) => void;
  onDelete: (id: string) => void;
  isUpdating: boolean;
  canManage?: boolean;
  canDelete?: boolean;
}

export function InboundWebhookRow({ webhook: wh, onToggle, onRotateSecret, onDelete, isUpdating, canManage = true, canDelete = true }: Props) {
  const [confirmDel, setConfirmDel]       = useState(false);
  const [confirmRotate, setConfirmRotate] = useState(false);
  const [copied, setCopied]               = useState<'url' | null>(null);

  function copyUrl() {
    if (!wh.webhook_url) return;
    navigator.clipboard.writeText(wh.webhook_url);
    setCopied('url');
    setTimeout(() => setCopied(null), 2000);
  }

  const icon = PROVIDER_ICON[wh.provider] ?? '🔗';
  const created = new Date(wh.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <tr className="border-b border-[#DFE1E6] hover:bg-[#FAFBFC] transition-colors">
      {/* Provider */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-base">{icon}</span>
          <span className="text-[13px] font-medium text-[#172B4D] capitalize">{wh.provider}</span>
        </div>
      </td>

      {/* Webhook URL */}
      <td className="px-4 py-3">
        {wh.webhook_url ? (
          <div className="flex items-center gap-1.5">
            <code className="max-w-[200px] truncate text-[11px] font-mono text-[#6B778C]">{wh.webhook_url}</code>
            <button onClick={copyUrl} className="shrink-0 text-[#5B6AF0]" title="Copy URL">
              {copied === 'url' ? <Check size={12} className="text-[#006644]" /> : <Copy size={12} />}
            </button>
          </div>
        ) : (
          <span className="text-[12px] text-[#A5ADBA]">—</span>
        )}
      </td>

      {/* Status */}
      <td className="px-4 py-3">
        <span className={[
          'rounded px-2 py-0.5 text-[10px] font-semibold',
          wh.is_active ? 'bg-[#E3FCEF] text-[#006644]' : 'bg-[#F4F5F7] text-[#6B778C]',
        ].join(' ')}>
          {wh.is_active ? 'Active' : 'Inactive'}
        </span>
      </td>

      {/* Created */}
      <td className="px-4 py-3 text-[12px] text-[#6B778C] whitespace-nowrap">{created}</td>

      {/* Actions */}
      <td className="px-4 py-3">
        {canManage && (
          <div className="flex items-center gap-1.5">
            {/* Toggle */}
            <button
              onClick={() => onToggle(wh)}
              disabled={isUpdating}
              className="rounded px-2 py-1 text-[11px] font-medium text-[#6B778C] hover:bg-[#F4F5F7] disabled:opacity-60 transition-colors"
            >
              {wh.is_active ? 'Disable' : 'Enable'}
            </button>

            {/* Rotate secret */}
            {confirmRotate ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => { onRotateSecret(wh); setConfirmRotate(false); }}
                  disabled={isUpdating}
                  className="rounded bg-[#FF8B00] px-2 py-0.5 text-[10px] font-medium text-white hover:bg-[#d97a00] disabled:opacity-60"
                >
                  Rotate
                </button>
                <button
                  onClick={() => setConfirmRotate(false)}
                  className="rounded border border-[#DFE1E6] px-2 py-0.5 text-[10px] text-[#6B778C] hover:bg-[#F4F5F7]"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmRotate(true)}
                className="flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
                title="Rotate secret"
              >
                <RefreshCw size={11} /> Rotate secret
              </button>
            )}

            {/* Delete */}
            {canDelete && (
              confirmDel ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { onDelete(wh.id); setConfirmDel(false); }}
                    className="rounded bg-[#BF2600] px-2 py-0.5 text-[10px] font-medium text-white hover:bg-[#a52200]"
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
        )}
      </td>
    </tr>
  );
}
