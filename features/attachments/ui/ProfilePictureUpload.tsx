'use client';

import { useRef, useState } from 'react';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { useAttachments, useUploadAttachment, useDeleteAttachment } from '../hooks';
import { UserAvatar } from '@/features/shared/ui/UserAvatar';

const MAX_BYTES = 5 * 1024 * 1024;

export function ProfilePictureUpload({
  userId,
  initials,
}: {
  userId: string;
  initials: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data }                                    = useAttachments('user', userId);
  const { mutate: upload, isPending: uploading }    = useUploadAttachment('user', userId);
  const { mutate: remove, isPending: deleting }     = useDeleteAttachment('user', userId);

  const latestFile = data?.items[0] ?? null;

  const avatarUser = {
    first_name:      initials[0] ?? '',
    last_name:       initials[1] ?? '',
    profile_picture: latestFile?.id ?? null,
  };

  function handleFile(file: File) {
    if (file.size > MAX_BYTES) { alert('Max file size is 5 MB.'); return; }
    upload(file);
  }

  function handleDelete() {
    if (!latestFile) return;
    remove(latestFile.id, { onSuccess: () => setConfirmDelete(false) });
  }

  const busy = uploading || deleting;

  return (
    <div className="flex items-center gap-5">
      {/* Avatar with camera overlay */}
      <div
        className="relative rounded-full overflow-hidden cursor-pointer group shrink-0"
        onClick={() => !busy && inputRef.current?.click()}
        title="Change profile photo"
      >
        <UserAvatar user={avatarUser} size="lg" />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          {uploading
            ? <Loader2 size={18} className="text-white animate-spin" />
            : <Camera size={18} className="text-white" />}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <button
          onClick={() => !busy && inputRef.current?.click()}
          disabled={busy}
          className="px-3 py-1.5 rounded border border-[#DFE1E6] text-[12px] font-medium text-[#172B4D] hover:bg-[#F4F5F7] disabled:opacity-60 transition-colors"
        >
          {uploading ? 'Uploading…' : 'Upload photo'}
        </button>

        {latestFile && !confirmDelete && (
          <button
            onClick={() => setConfirmDelete(true)}
            disabled={busy}
            className="flex items-center gap-1 px-3 py-1.5 rounded border border-[#FFEBE6] text-[12px] font-medium text-[#BF2600] hover:bg-[#FFEBE6] disabled:opacity-60 transition-colors"
          >
            <Trash2 size={11} /> Remove photo
          </button>
        )}

        {confirmDelete && (
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-[#6B778C]">Remove photo?</span>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-2 py-0.5 rounded bg-[#BF2600] text-[11px] font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
            >
              {deleting ? '…' : 'Yes'}
            </button>
            <button
              onClick={() => setConfirmDelete(false)}
              className="px-2 py-0.5 rounded border border-[#DFE1E6] text-[11px] text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
            >
              No
            </button>
          </div>
        )}

        <p className="text-[11px] text-[#A5ADBA]">JPG, PNG or GIF · Max 5 MB</p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); e.target.value = ''; }}
      />
    </div>
  );
}
