'use client';

import { File, Download, Trash2, Loader2 } from 'lucide-react';
import { useAttachments, useUploadAttachment, useDownloadAttachment, useDeleteAttachment } from '@/features/attachments/hooks';
import { FileDropzone } from '@/features/attachments/ui/FileDropzone';
import { useComments } from '@/features/comments/hooks';
import type { Comment } from '@/features/comments/types';
import type { Attachment } from '@/features/attachments/types';
import { useState } from 'react';

function formatBytes(bytes: number | null): string {
  if (!bytes) return '—';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function FileListItem({
  file,
  entityType,
  entityId,
}: {
  file: Attachment;
  entityType: 'ticket' | 'comment';
  entityId: string;
}) {
  const [confirmDel, setConfirmDel]               = useState(false);
  const { mutate: download, isPending: downloading } = useDownloadAttachment();
  const { mutate: del, isPending: deleting }         = useDeleteAttachment(entityType, entityId);

  return (
    <div className="flex items-center gap-2 py-1.5 px-1 rounded hover:bg-[#F4F5F7] group transition-colors">
      <File size={13} className="text-[#6B778C] shrink-0" />
      <span className="flex-1 text-[12px] text-[#172B4D] truncate" title={file.original_filename}>
        {file.original_filename}
      </span>
      <span className="text-[11px] text-[#A5ADBA] shrink-0">{formatBytes(file.file_size_bytes)}</span>

      {confirmDel ? (
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => del(file.id, { onSuccess: () => setConfirmDel(false) })}
            disabled={deleting}
            className="px-1.5 py-0.5 rounded bg-[#BF2600] text-[10px] font-medium text-white hover:bg-[#a52200] disabled:opacity-60"
          >
            {deleting ? '…' : 'Del'}
          </button>
          <button
            onClick={() => setConfirmDel(false)}
            className="px-1.5 py-0.5 rounded border border-[#DFE1E6] text-[10px] text-[#6B778C] hover:bg-[#F4F5F7]"
          >
            No
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={() => download(file.id)}
            disabled={downloading}
            className="p-1 rounded text-[#5B6AF0] hover:bg-[#EEF0FD] disabled:opacity-60"
            title="Download"
          >
            <Download size={12} />
          </button>
          <button
            onClick={() => setConfirmDel(true)}
            className="p-1 rounded text-[#6B778C] hover:bg-[#FFEBE6] hover:text-[#BF2600]"
            title="Delete"
          >
            <Trash2 size={12} />
          </button>
        </div>
      )}
    </div>
  );
}

function CommentFileItems({ comment }: { comment: Comment }) {
  const { data } = useAttachments('comment', comment.id);
  const files = data?.items ?? [];
  if (files.length === 0) return null;
  return (
    <>
      {files.map(f => (
        <FileListItem key={f.id} file={f} entityType="comment" entityId={comment.id} />
      ))}
    </>
  );
}

export function TicketAllAttachmentsPanel({ ticketId }: { ticketId: string }) {
  const { data: ticketData, isLoading }          = useAttachments('ticket', ticketId);
  const { mutate: upload, isPending: uploading } = useUploadAttachment('ticket', ticketId);
  const { data: commentsData }                   = useComments(ticketId);

  const ticketFiles       = ticketData?.items ?? [];
  const commentsWithFiles = (commentsData?.items ?? []).filter(c => c.file_ids.length > 0);
  const hasAnyFiles       = ticketFiles.length > 0 || commentsWithFiles.length > 0;

  return (
    <div className="flex flex-col gap-2">
      <FileDropzone onFile={upload} uploading={uploading} />

      {isLoading ? (
        <div className="flex justify-center py-3">
          <Loader2 size={16} className="animate-spin text-[#5B6AF0]" />
        </div>
      ) : !hasAnyFiles ? (
        <p className="text-[12px] text-[#A5ADBA]">No files attached yet.</p>
      ) : (
        <div className="flex flex-col">
          {ticketFiles.map(f => (
            <FileListItem key={f.id} file={f} entityType="ticket" entityId={ticketId} />
          ))}

          {commentsWithFiles.length > 0 && (
            <>
              {ticketFiles.length > 0 && (
                <div className="my-1 border-t border-[#F4F5F7]" />
              )}
              <p className="text-[10px] font-semibold text-[#A5ADBA] uppercase tracking-wide px-1 mb-0.5">
                From comments
              </p>
              {commentsWithFiles.map(c => (
                <CommentFileItems key={c.id} comment={c} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
