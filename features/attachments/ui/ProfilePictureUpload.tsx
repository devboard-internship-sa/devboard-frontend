'use client';

import { useRef } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { useAttachments, useUploadAttachment } from '../hooks';
import { useDownloadAttachment } from '../hooks';

const MAX_BYTES = 5 * 1024 * 1024;

export function ProfilePictureUpload({
  userId,
  initials,
}: {
  userId: string;
  initials: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { data }                                = useAttachments('user', userId);
  const { mutate: upload, isPending: uploading } = useUploadAttachment('user', userId);
  const { mutate: getUrl, isPending: loadingUrl } = useDownloadAttachment();

  const latestFile = data?.items[0] ?? null;

  function handleFile(file: File) {
    if (file.size > MAX_BYTES) { alert('Max file size is 5 MB.'); return; }
    upload(file);
  }

  return (
    <div className="flex items-center gap-5">
      {/* Avatar with camera overlay */}
      <div
        className="relative w-16 h-16 rounded-full overflow-hidden cursor-pointer group shrink-0"
        onClick={() => !uploading && inputRef.current?.click()}
        title="Change profile photo"
      >
        {latestFile ? (
          <img
            src={`/api/attachments/${latestFile.id}/download/?inline=true`}
            alt="Profile"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-[#5B6AF0] flex items-center justify-center text-white text-[20px] font-bold">
            {initials}
          </div>
        )}

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          {uploading
            ? <Loader2 size={18} className="text-white animate-spin" />
            : <Camera size={18} className="text-white" />}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <button
          onClick={() => !uploading && inputRef.current?.click()}
          disabled={uploading}
          className="px-3 py-1.5 rounded border border-[#DFE1E6] text-[12px] font-medium text-[#172B4D] hover:bg-[#F4F5F7] disabled:opacity-60 transition-colors"
        >
          {uploading ? 'Uploading…' : 'Upload photo'}
        </button>
        {latestFile && (
          <button
            onClick={() => getUrl(latestFile.id)}
            disabled={loadingUrl}
            className="text-[12px] text-[#5B6AF0] hover:underline disabled:opacity-60"
          >
            View current photo
          </button>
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
