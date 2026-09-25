'use client';

import { useParams } from 'next/navigation';
import { AttachmentsPanel } from '@/features/attachments/ui/AttachmentsPanel';
import { useProjectPermissions } from '@/features/permissions/hooks';

export default function ProjectFilesPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const { canEditProject } = useProjectPermissions(projectId);

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8">
      <h2 className="text-[20px] font-semibold text-[#172B4D] mb-6">Files</h2>
      <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
        <AttachmentsPanel
          entityType="project"
          entityId={projectId}
          title="Project files"
          readOnly={!canEditProject}
        />
      </div>
    </div>
  );
}
