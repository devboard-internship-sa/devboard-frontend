'use client';

import { FileRow } from './FileRow';
import type { Attachment, EntityType } from '../types';

export function FileTable({
  files,
  entityType,
  entityId,
  canDelete = true,
}: {
  files: Attachment[];
  entityType: EntityType;
  entityId: string;
  canDelete?: boolean;
}) {
  if (files.length === 0) {
    return (
      <p className="text-[13px] text-[#A5ADBA] py-2">No files attached yet.</p>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[#DFE1E6]">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-[#FAFBFC] border-b border-[#DFE1E6]">
            {['Name', 'Type', 'Size', 'Uploaded', ''].map((h, i) => (
              <th
                key={i}
                className="px-3 py-2 text-left text-[11px] font-semibold text-[#6B778C] uppercase tracking-wide"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {files.map(f => (
            <FileRow key={f.id} file={f} entityType={entityType} entityId={entityId} canDelete={canDelete} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
