import { api } from '@/lib/axios';
import type {
  Attachment,
  FileDownloadUrl,
  PaginatedAttachments,
  EntityType,
  UploadUrlResponse,
  UploadAttachmentPayload,
} from '../types';

// Files service only accepts these MIME types — anything else falls back to octet-stream
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'application/pdf', 'text/plain', 'text/csv', 'application/json',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-powerpoint',
  'application/zip', 'application/octet-stream', 'application/x-zip-compressed',
]);

// Files service regex: ^[a-zA-Z0-9._-]+$ — sanitize before sending
function sanitizeFilename(name: string): string {
  // Split off extension so we preserve it
  const lastDot = name.lastIndexOf('.');
  const base = lastDot > 0 ? name.slice(0, lastDot) : name;
  const ext  = lastDot > 0 ? name.slice(lastDot)    : '';
  const clean = base
    .replace(/\s+/g, '_')            // spaces → underscore
    .replace(/[^a-zA-Z0-9._-]/g, '') // remove remaining unsafe chars
    || 'file';
  return clean + ext.replace(/[^a-zA-Z0-9._-]/g, '');
}

function safeContentType(mime: string): string {
  const lower = mime.split(';')[0].trim().toLowerCase();
  return ALLOWED_MIME_TYPES.has(lower) ? lower : 'application/octet-stream';
}

export async function listAttachments(
  entityType: EntityType,
  entityId: string,
  limit = 100,
): Promise<PaginatedAttachments> {
  const res = await api.get<PaginatedAttachments>('/attachments/', {
    params: { entity_type: entityType, entity_id: entityId, status: 'completed', limit },
  });
  return res.data;
}

export async function requestUploadUrl(payload: UploadAttachmentPayload): Promise<UploadUrlResponse> {
  const res = await api.post<UploadUrlResponse>('/attachments/upload-url/', payload);
  return res.data;
}

// Step 2: PUT directly to the presigned URL — no auth headers, plain fetch
export async function uploadToPresignedUrl(uploadUrl: string, file: File): Promise<void> {
  const res = await fetch(uploadUrl, {
    method: 'PUT',
    body: file,
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
  });
  if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
}

export async function confirmUpload(fileId: string): Promise<Attachment> {
  const res = await api.post<Attachment>(`/attachments/${fileId}/confirm/`);
  return res.data;
}

export async function deleteAttachment(fileId: string): Promise<void> {
  await api.delete(`/attachments/${fileId}/`);
}

export async function bulkDownloadUrls(
  fileIds: string[],
  inline = false,
): Promise<FileDownloadUrl[]> {
  const res = await api.post<FileDownloadUrl[]>('/attachments/download-urls/', {
    file_ids: fileIds,
    inline,
  });
  return res.data;
}

// Full 3-step upload: request URL → PUT → confirm
export async function uploadAttachment(
  file: File,
  entityType: EntityType,
  entityId: string,
): Promise<Attachment> {
  const contentType = safeContentType(file.type);
  const { file_id, upload_url } = await requestUploadUrl({
    original_filename: sanitizeFilename(file.name),
    declared_content_type: contentType,
    entity_type: entityType,
    entity_id: entityId,
    declared_size_bytes: file.size,
  });
  await uploadToPresignedUrl(upload_url, file);
  return confirmUpload(file_id);
}
