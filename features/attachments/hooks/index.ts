'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import * as fetchers from '../fetchers';
import type { EntityType } from '../types';

const KEY = (entityType: EntityType, entityId: string) =>
  ['attachments', entityType, entityId] as const;

export function useAttachments(entityType: EntityType, entityId: string) {
  return useQuery({
    queryKey: KEY(entityType, entityId),
    queryFn: () => fetchers.listAttachments(entityType, entityId),
    enabled: !!entityId,
  });
}

export function useUploadAttachment(entityType: EntityType, entityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => fetchers.uploadAttachment(file, entityType, entityId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY(entityType, entityId) });
      toast.success('File uploaded.');
    },
    onError: () => toast.error('Upload failed. Please try again.'),
  });
}

export function useDeleteAttachment(entityType: EntityType, entityId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (fileId: string) => fetchers.deleteAttachment(fileId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY(entityType, entityId) });
      toast.success('File deleted.');
    },
    onError: () => toast.error('Could not delete file.'),
  });
}

export function useDownloadAttachment() {
  return useMutation({
    mutationFn: async (fileId: string) => {
      const urls = await fetchers.bulkDownloadUrls([fileId], false);
      return urls[0]?.download_url ?? null;
    },
    onSuccess: (url) => {
      if (url) window.open(url, '_blank', 'noopener');
    },
    onError: () => toast.error('Could not get download link.'),
  });
}
