'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Edit2, Loader2, Plus, Tag, Trash2 } from 'lucide-react';
import { useLabels } from '@/features/labels/hooks';
import { Pagination } from '@/components/ui/Pagination';
import { LabelFormModal } from '@/features/labels/ui/LabelFormModal';
import { DeleteLabelModal } from '@/features/labels/ui/DeleteLabelModal';
import { LabelPill } from '@/features/labels/ui/LabelPill';
import { useProjectPermissions } from '@/features/permissions/hooks';
import type { Label } from '@/features/labels/types';

const LIMIT = 20;

export default function LabelsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const [offset, setOffset] = useState(0);
  const { data, isLoading } = useLabels(projectId, { limit: LIMIT, offset });
  const { canManageLabels } = useProjectPermissions(projectId);

  const [createOpen, setCreateOpen]   = useState(false);
  const [editTarget, setEditTarget]   = useState<Label | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Label | null>(null);

  const labels = data?.items ?? [];

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <button
        onClick={() => router.push(`/app/projects/${projectId}`)}
        className="flex items-center gap-1.5 text-[13px] text-[#6B778C] hover:text-[#172B4D] mb-5 transition-colors"
      >
        <ArrowLeft size={14} /> Back to project
      </button>

      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Tag size={18} className="text-[#5B6AF0]" />
          <h1 className="text-[20px] font-semibold text-[#172B4D]">Labels</h1>
          {data && (
            <span className="ml-1 text-[13px] text-[#6B778C]">{data.total}</span>
          )}
        </div>
        {canManageLabels && (
          <button
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors"
          >
            <Plus size={14} /> New label
          </button>
        )}
      </div>

      <div className="bg-white rounded-lg border border-[#DFE1E6] overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={24} className="animate-spin text-[#5B6AF0]" />
          </div>
        ) : labels.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Tag size={32} className="text-[#DFE1E6]" />
            <p className="text-[13px] text-[#6B778C]">No labels yet.</p>
            {canManageLabels && (
              <button
                onClick={() => setCreateOpen(true)}
                className="text-[13px] text-[#5B6AF0] hover:underline"
              >
                Create your first label
              </button>
            )}
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
                {['', 'Label', 'Actions'].map((h) => (
                  <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#6B778C]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {labels.map((label) => (
                <tr key={label.id} className="border-b border-[#DFE1E6] last:border-0 hover:bg-[#FAFBFC] transition-colors">
                  <td className="px-3.5 py-3 w-10">
                    <div
                      style={{ background: label.color }}
                      className="w-4 h-4 rounded border border-black/[0.08]"
                    />
                  </td>
                  <td className="px-3.5 py-3">
                    <LabelPill name={label.name} color={label.color} />
                  </td>
                  <td className="px-3.5 py-3">
                    {canManageLabels && (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setEditTarget(label)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#DFE1E6] text-[12px] text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
                        >
                          <Edit2 size={11} /> Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(label)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded border border-[#FFEBE6] text-[12px] text-[#BF2600] hover:bg-[#FFEBE6] transition-colors"
                        >
                          <Trash2 size={11} /> Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && data.total > LIMIT && (
        <div className="mt-4 flex items-center justify-between">
          <span className="text-[12px] text-[#6B778C]">
            {offset + 1}–{Math.min(offset + LIMIT, data.total)} of {data.total}
          </span>
          <Pagination
            page={Math.floor(offset / LIMIT) + 1}
            totalPages={Math.ceil(data.total / LIMIT)}
            goToPage={(p) => setOffset((p - 1) * LIMIT)}
          />
        </div>
      )}

      {createOpen && (
        <LabelFormModal projectId={projectId} onClose={() => setCreateOpen(false)} />
      )}
      {editTarget && (
        <LabelFormModal projectId={projectId} label={editTarget} onClose={() => setEditTarget(null)} />
      )}
      {deleteTarget && (
        <DeleteLabelModal projectId={projectId} label={deleteTarget} onClose={() => setDeleteTarget(null)} />
      )}
    </div>
  );
}
