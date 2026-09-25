'use client';

import { useState } from 'react';
import { File, Download, Trash2 } from 'lucide-react';
import { useDownloadAttachment, useDeleteAttachment } from '../hooks';
import type { Attachment, EntityType } from '../types';

function formatBytes(bytes: number | null): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function FileRow({
  file,
  entityType,
  entityId,
}: {
  file: Attachment;
  entityType: EntityType;
  entityId: string;
}) {
  const [confirmDel, setConfirmDel] = useState(false);
  const { mutate: download, isPending: downloading } = useDownloadAttachment();
  const { mutate: del,      isPending: deleting }    = useDeleteAttachment(entityType, entityId);

  return (
    <tr className="border-b border-[#DFE1E6] hover:bg-[#FAFBFC] transition-colors">
      <td className="px-3 py-2.5">
        <div className="flex items-center gap-2">
          <File size={14} className="text-[#6B778C] shrink-0" />
          <span className="text-[13px] font-medium text-[#172B4D] truncate max-w-[240px]">
            {file.original_filename}
          </span>
        </div>
      </td>
      <td className="px-3 py-2.5 text-[12px] text-[#6B778C] whitespace-nowrap">
        {file.detected_content_type ?? '—'}
      </td>
      <td className="px-3 py-2.5 text-[12px] text-[#6B778C] whitespace-nowrap">
        {formatBytes(file.file_size_bytes)}
      </td>
      <td className="px-3 py-2.5 text-[12px] text-[#6B778C] whitespace-nowrap">
        {formatDate(file.created_at)}
      </td>
      <td className="px-3 py-2.5">
        {confirmDel ? (
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] text-[#6B778C]">Delete?</span>
            <button
              onClick={() => del(file.id)}
              disabled={deleting}
              className="px-2 py-0.5 rounded bg-[#BF2600] text-[11px] font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
            >
              {deleting ? '…' : 'Yes'}
            </button>
            <button
              onClick={() => setConfirmDel(false)}
              className="px-2 py-0.5 rounded border border-[#DFE1E6] text-[11px] text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
            >
              No
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-1">
            <button
              onClick={() => download(file.id)}
              disabled={downloading}
              className="p-1.5 rounded text-[#5B6AF0] hover:bg-[#EEF0FD] disabled:opacity-60 transition-colors"
              title="Download"
            >
              <Download size={13} />
            </button>
            <button
              onClick={() => setConfirmDel(true)}
              className="p-1.5 rounded text-[#6B778C] hover:bg-[#FFEBE6] hover:text-[#BF2600] transition-colors"
              title="Delete"
            >
              <Trash2 size={13} />
            </button>
          </div>
        )}
      </td>
    </tr>
  );
}
