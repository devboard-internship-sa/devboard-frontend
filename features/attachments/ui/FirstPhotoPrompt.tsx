'use client';

import { useRef, useState } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { useCurrentUser } from '@/features/auth/hooks';
import { useAttachments, useUploadAttachment } from '../hooks';
import { CameraCapture } from './CameraCapture';

const STORAGE_KEY = 'devboard_photo_prompt_dismissed';
const MAX_BYTES   = 5 * 1024 * 1024;

function isDismissed(): boolean {
  try { return !!localStorage.getItem(STORAGE_KEY); } catch { return false; }
}
function dismiss() {
  try { localStorage.setItem(STORAGE_KEY, '1'); } catch { /* ignore */ }
}

export function FirstPhotoPrompt() {
  const user = useCurrentUser();
  const { data: pics }                        = useAttachments('user', user?.id ?? '');
  const { mutate: upload, isPending }         = useUploadAttachment('user', user?.id ?? '');
  const fileRef                               = useRef<HTMLInputElement>(null);
  const [dismissed, setDismissed]             = useState(isDismissed);
  const [showCamera, setShowCamera]           = useState(false);

  const hasPhoto = (pics?.items.length ?? 0) > 0;

  if (!user || hasPhoto || dismissed) return null;

  function close() { dismiss(); setDismissed(true); }

  function handleFile(file: File) {
    if (file.size > MAX_BYTES) { alert('Max file size is 5 MB.'); return; }
    upload(file, { onSuccess: close });
  }

  return (
    <>
      {showCamera && (
        <CameraCapture
          onCapture={file => { setShowCamera(false); handleFile(file); }}
          onClose={() => setShowCamera(false)}
        />
      )}

      <div className="fixed bottom-5 right-5 z-40 w-80 bg-white rounded-xl shadow-xl border border-[#DFE1E6] p-5">
        <button
          onClick={close}
          className="absolute top-3 right-3 p-1 rounded hover:bg-[#F4F5F7] text-[#6B778C]"
          title="Dismiss"
        >
          <X size={14} />
        </button>

        <p className="font-semibold text-[#172B4D] text-[14px] mb-1">Add a profile photo</p>
        <p className="text-[12px] text-[#6B778C] mb-4">
          Help your teammates recognise you. You can always change it later in your profile.
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => setShowCamera(true)}
            disabled={isPending}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded border border-[#DFE1E6] text-[12px] font-medium text-[#172B4D] hover:bg-[#F4F5F7] disabled:opacity-60 transition-colors"
          >
            <Camera size={13} /> Take selfie
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            disabled={isPending}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded bg-[#5B6AF0] text-[12px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            <Upload size={13} /> {isPending ? 'Uploading…' : 'Upload photo'}
          </button>
        </div>

        <button onClick={close} className="mt-3 w-full text-[11px] text-[#A5ADBA] hover:text-[#6B778C] transition-colors">
          Skip for now
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }}
        />
      </div>
    </>
  );
}
