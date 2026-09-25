export type PreviewType = 'image' | 'pdf' | null;

export function getPreviewType(mime: string | null, filename: string): PreviewType {
  const m = mime ?? '';
  if (m.startsWith('image/')) return 'image';
  if (m === 'application/pdf') return 'pdf';
  return null;
}
