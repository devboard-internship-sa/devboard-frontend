'use client';

import { Loader2 } from 'lucide-react';
import { useAttachments, useUploadAttachment } from '../hooks';
import { FileDropzone } from './FileDropzone';
import { FileTable } from './FileTable';
import type { EntityType } from '../types';

export function AttachmentsPanel({
  entityType,
  entityId,
  title = 'Attachments',
  compact = false,
  readOnly = false,
}: {
  entityType: EntityType;
  entityId: string;
  title?: string;
  compact?: boolean;
  readOnly?: boolean;
}) {
  const { data, isLoading }                     = useAttachments(entityType, entityId);
  const { mutate: upload, isPending: uploading } = useUploadAttachment(entityType, entityId);

  const files = data?.items ?? [];

  return (
    <div className="flex flex-col gap-3">
      {!compact && (
        <h3 className="text-[13px] font-semibold text-[#172B4D] uppercase tracking-wide">
          {title}
        </h3>
      )}

      {!readOnly && <FileDropzone onFile={upload} uploading={uploading} />}

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Loader2 size={20} className="animate-spin text-[#5B6AF0]" />
        </div>
      ) : (
        <FileTable files={files} entityType={entityType} entityId={entityId} canDelete={!readOnly} />
      )}
    </div>
  );
}
