'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Download, FileX } from 'lucide-react';
import type { Attachment } from '../types';
import { getPreviewType } from './getPreviewType';

export function FilePreviewModal({
  file,
  downloadUrl,
  onClose,
}: {
  file: Attachment;
  downloadUrl: string;
  onClose: () => void;
}) {
  const type = getPreviewType(file.detected_content_type, file.original_filename);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const modal = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="flex w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        style={{ maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[#DFE1E6] px-4 py-3">
          <span className="max-w-[70%] truncate text-[13px] font-medium text-[#172B4D]">
            {file.original_filename}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={downloadUrl}
              download={file.original_filename}
              className="flex items-center gap-1 rounded border border-[#DFE1E6] px-3 py-1.5 text-[12px] font-medium text-[#172B4D] transition-colors hover:bg-[#F4F5F7]"
            >
              <Download size={13} /> Download
            </a>
            <button
              onClick={onClose}
              className="rounded p-1.5 text-[#6B778C] transition-colors hover:bg-[#F4F5F7]"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Preview area */}
        <div
          className="flex min-h-0 flex-1 items-center justify-center overflow-auto bg-[#F4F5F7]"
          style={{ minHeight: '60vh' }}
        >
          {type === 'image' && (
            <img
              src={downloadUrl}
              alt={file.original_filename}
              className="max-h-full max-w-full object-contain p-4"
            />
          )}

          {type === 'pdf' && (
            <iframe
              src={downloadUrl}
              title={file.original_filename}
              className="w-full flex-1 border-none"
              style={{ height: '75vh' }}
            />
          )}

          {type === null && (
            <div className="flex flex-col items-center gap-3 py-16 text-[#6B778C]">
              <FileX size={40} strokeWidth={1.5} />
              <p className="text-[13px]">Preview not available for this file type.</p>
              <a
                href={downloadUrl}
                download={file.original_filename}
                className="rounded bg-[#5B6AF0] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#4A59DF]"
              >
                Download file
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
