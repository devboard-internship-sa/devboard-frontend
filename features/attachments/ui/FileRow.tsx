'use client';

import { useState } from 'react';
import { File, Download, Trash2, Eye, Loader2 } from 'lucide-react';
import { useDownloadAttachment, useDeleteAttachment } from '../hooks';
import { bulkDownloadUrls } from '../fetchers';
import { FilePreviewModal } from './FilePreviewModal';
import { getPreviewType } from './getPreviewType';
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
  canDelete = true,
}: {
  file: Attachment;
  entityType: EntityType;
  entityId: string;
  canDelete?: boolean;
}) {
  const [confirmDel, setConfirmDel]           = useState(false);
  const [previewUrl, setPreviewUrl]           = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview]   = useState(false);

  const { mutate: download, isPending: downloading } = useDownloadAttachment();
  const { mutate: del,      isPending: deleting }    = useDeleteAttachment(entityType, entityId);

  const previewType = getPreviewType(file.detected_content_type, file.original_filename);

  async function openPreview() {
    setLoadingPreview(true);
    try {
      const urls = await bulkDownloadUrls([file.id], true);
      const url  = urls[0]?.download_url;
      if (url) setPreviewUrl(url);
    } finally {
      setLoadingPreview(false);
    }
  }

  return (
    <>
      <tr className="border-b border-[#DFE1E6] hover:bg-[#FAFBFC] transition-colors">
        <td className="px-3 py-2.5">
          <div className="flex items-center gap-2">
            <File size={14} className="text-[#6B778C] shrink-0" />
            {previewType !== null ? (
              <button
                onClick={openPreview}
                disabled={loadingPreview}
                className="text-[13px] font-medium text-[#5B6AF0] hover:underline truncate max-w-[240px] text-left disabled:opacity-60"
                title="Preview"
              >
                {loadingPreview
                  ? <Loader2 size={13} className="animate-spin inline" />
                  : file.original_filename}
              </button>
            ) : (
              <span className="text-[13px] font-medium text-[#172B4D] truncate max-w-[240px]">
                {file.original_filename}
              </span>
            )}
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
          {canDelete && confirmDel ? (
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
              {previewType !== null && (
                <button
                  onClick={openPreview}
                  disabled={loadingPreview}
                  className="p-1.5 rounded text-[#6B778C] hover:bg-[#F4F5F7] hover:text-[#172B4D] disabled:opacity-60 transition-colors"
                  title="Preview"
                >
                  {loadingPreview ? <Loader2 size={13} className="animate-spin" /> : <Eye size={13} />}
                </button>
              )}
              <button
                onClick={() => download(file.id)}
                disabled={downloading}
                className="p-1.5 rounded text-[#5B6AF0] hover:bg-[#EEF0FD] disabled:opacity-60 transition-colors"
                title="Download"
              >
                <Download size={13} />
              </button>
              {canDelete && (
                <button
                  onClick={() => setConfirmDel(true)}
                  className="p-1.5 rounded text-[#6B778C] hover:bg-[#FFEBE6] hover:text-[#BF2600] transition-colors"
                  title="Delete"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          )}
        </td>
      </tr>

      {previewUrl && (
        <FilePreviewModal
          file={file}
          downloadUrl={previewUrl}
          onClose={() => setPreviewUrl(null)}
        />
      )}
    </>
  );
}
