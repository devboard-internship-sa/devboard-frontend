export type EntityType = 'user' | 'team' | 'project' | 'ticket' | 'comment';

export interface Attachment {
  id: string;
  original_filename: string;
  detected_content_type: string | null;
  file_size_bytes: number | null;
  status: 'pending' | 'completed' | 'failed';
  entity_type: string;
  entity_id: string;
  uploader_id: string;
  metadata: Record<string, string>;
  created_at: string;
}

export interface PaginatedAttachments {
  items: Attachment[];
  total_count: number;
  limit: number;
  offset: number;
}

export interface UploadUrlResponse {
  file_id: string;
  upload_url: string;
  expires_at: string;
}

export interface FileDownloadUrl {
  file_id: string;
  download_url: string;
  expires_at: string;
}

export interface UploadAttachmentPayload {
  original_filename: string;
  declared_content_type: string;
  entity_type: EntityType;
  entity_id: string;
  declared_size_bytes: number;
}
