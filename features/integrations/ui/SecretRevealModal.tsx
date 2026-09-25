'use client';

import { useState } from 'react';
import { Copy, Check, X } from 'lucide-react';

interface Props {
  secret: string;
  webhookUrl: string | null;
  provider: string;
  onClose: () => void;
}

export function SecretRevealModal({ secret, webhookUrl, provider, onClose }: Props) {
  const [copied, setCopied] = useState<'secret' | 'url' | null>(null);

  function copy(text: string, key: 'secret' | 'url') {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#DFE1E6] px-5 py-4">
          <h2 className="text-[15px] font-semibold text-[#172B4D]">Webhook created</h2>
          <button onClick={onClose} className="rounded p-1 text-[#6B778C] hover:bg-[#F4F5F7]">
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-5">
          <div className="rounded-lg border border-[#FFD2CC] bg-[#FFEBE6] px-4 py-3 text-[12px] text-[#BF2600]">
            Copy your secret token now — it will not be shown again.
          </div>

          {/* Provider */}
          <div className="flex items-center gap-2 text-[13px] text-[#6B778C]">
            <span className="font-medium text-[#172B4D] capitalize">{provider}</span>
            <span>webhook configured</span>
          </div>

          {/* Secret */}
          <div>
            <p className="mb-1.5 text-[12px] font-medium text-[#172B4D]">Secret token</p>
            <div className="flex items-center gap-2 rounded-lg border border-[#DFE1E6] bg-[#F4F5F7] px-3 py-2.5">
              <code className="flex-1 break-all text-[11px] font-mono text-[#172B4D]">{secret}</code>
              <button onClick={() => copy(secret, 'secret')} className="shrink-0 text-[#5B6AF0]">
                {copied === 'secret' ? <Check size={14} className="text-[#006644]" /> : <Copy size={14} />}
              </button>
            </div>
          </div>

          {/* Webhook URL */}
          {webhookUrl && (
            <div>
              <p className="mb-1.5 text-[12px] font-medium text-[#172B4D]">Webhook URL</p>
              <div className="flex items-center gap-2 rounded-lg border border-[#DFE1E6] bg-[#F4F5F7] px-3 py-2.5">
                <code className="flex-1 break-all text-[11px] font-mono text-[#172B4D]">{webhookUrl}</code>
                <button onClick={() => copy(webhookUrl, 'url')} className="shrink-0 text-[#5B6AF0]">
                  {copied === 'url' ? <Check size={14} className="text-[#006644]" /> : <Copy size={14} />}
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              onClick={onClose}
              className="rounded bg-[#5B6AF0] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#4A59DF] transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
