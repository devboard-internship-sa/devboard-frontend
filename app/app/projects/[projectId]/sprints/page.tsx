'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Loader2, Plus } from 'lucide-react';

import { useSprints } from '@/features/sprints/hooks';
import { useTickets } from '@/features/tickets/hooks';
import { Pagination } from '@/components/ui/Pagination';
import { SprintStatusBadge } from '@/features/sprints/ui/SprintStatusBadge';
import { SprintFormModal } from '@/features/sprints/ui/SprintFormModal';
import { DeleteSprintModal } from '@/features/sprints/ui/DeleteSprintModal';
import { StartSprintModal } from '@/features/sprints/ui/StartSprintModal';
import { CompleteSprintModal } from '@/features/sprints/ui/CompleteSprintModal';
import { useProjectPermissions } from '@/features/permissions/hooks';
import type { Sprint } from '@/features/sprints/types';

type ModalKind = 'create' | 'edit' | 'delete' | 'start' | 'complete' | null;

function fmt(date: string | null | undefined) {
  if (!date) return '—';
  return new Date(date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

const LIMIT = 10;

export default function SprintsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [offset, setOffset] = useState(0);

  const { data: sprintsData, isLoading } = useSprints(projectId, { limit: LIMIT, offset });
  const { data: ticketsData }            = useTickets(projectId);
  const { canManageSprints }             = useProjectPermissions(projectId);

  const [modal, setModal]   = useState<ModalKind>(null);
  const [target, setTarget] = useState<Sprint | null>(null);

  const sprints = sprintsData?.items ?? [];
  const tickets = ticketsData?.items ?? [];

  function open(kind: ModalKind, sprint?: Sprint) {
    setModal(kind);
    setTarget(sprint ?? null);
  }
  function close() { setModal(null); setTarget(null); }

  function ticketCount(sprintId: string) {
    return tickets.filter(t => t.sprint?.id === sprintId).length;
  }
  function openTicketCount(sprintId: string) {
    return tickets.filter(t => t.sprint?.id === sprintId && t.status !== 'done').length;
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F4F5F7]">
        <Loader2 size={28} className="animate-spin text-[#5B6AF0]" />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F5F7]">
      <div className="p-5 lg:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-[16px] font-semibold text-[#172B4D]">Sprints</h1>
          {canManageSprints && (
            <button
              onClick={() => open('create')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#5B6AF0] text-white text-[13px] font-medium hover:bg-[#4A59DF] transition-colors"
            >
              <Plus size={14} /> New sprint
            </button>
          )}
        </div>

        {/* Table */}
        {sprints.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#6B778C]">
            <p className="text-[14px] mb-1">No sprints yet.</p>
            <p className="text-[12px]">Create a sprint to start planning your work.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-[#DFE1E6] overflow-hidden">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
                  {['Sprint', 'Status', 'Start', 'End', 'Tickets', 'Actions'].map(h => (
                    <th key={h} className="px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#6B778C] uppercase tracking-wide">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sprints.map(s => (
                  <tr key={s.id} className="border-b border-[#DFE1E6] last:border-0 hover:bg-[#FAFBFC] transition-colors">
                    <td className="px-3.5 py-3">
                      <p className="text-[13px] font-medium text-[#172B4D]">{s.name}</p>
                      {s.goal && (
                        <p className="text-[11px] text-[#6B778C] mt-0.5 truncate max-w-[220px]">{s.goal}</p>
                      )}
                    </td>
                    <td className="px-3.5 py-3">
                      <SprintStatusBadge status={s.status} />
                    </td>
                    <td className="px-3.5 py-3 text-[12px] text-[#6B778C]">{fmt(s.start_date)}</td>
                    <td className="px-3.5 py-3 text-[12px] text-[#6B778C]">{fmt(s.end_date)}</td>
                    <td className="px-3.5 py-3 text-[12px] text-[#6B778C]">{ticketCount(s.id)}</td>
                    <td className="px-3.5 py-3">
                      {canManageSprints && (
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => open('edit', s)}
                            className="px-2.5 py-1 rounded border border-[#DFE1E6] text-[12px] text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
                          >
                            Edit
                          </button>
                          {s.status === 'planned' && (
                            <button
                              onClick={() => open('start', s)}
                              className="px-2.5 py-1 rounded bg-[#5B6AF0] text-[12px] font-medium text-white hover:bg-[#4A59DF] transition-colors"
                            >
                              Start
                            </button>
                          )}
                          {s.status === 'active' && (
                            <button
                              onClick={() => open('complete', s)}
                              className="px-2.5 py-1 rounded bg-[#5B6AF0] text-[12px] font-medium text-white hover:bg-[#4A59DF] transition-colors"
                            >
                              Complete
                            </button>
                          )}
                          <button
                            onClick={() => open('delete', s)}
                            className="px-2.5 py-1 rounded border border-[#FFEBE6] text-[12px] text-[#BF2600] hover:bg-[#FFEBE6] transition-colors"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {sprintsData && sprintsData.total > LIMIT && (
          <div className="mt-4 flex items-center justify-between">
            <span className="text-[12px] text-[#6B778C]">
              {offset + 1}–{Math.min(offset + LIMIT, sprintsData.total)} of {sprintsData.total}
            </span>
            <Pagination
              page={Math.floor(offset / LIMIT) + 1}
              totalPages={Math.ceil(sprintsData.total / LIMIT)}
              goToPage={(p) => setOffset((p - 1) * LIMIT)}
            />
          </div>
        )}
      </div>

      {modal === 'create' && (
        <SprintFormModal projectId={projectId} onClose={close} />
      )}
      {modal === 'edit' && target && (
        <SprintFormModal projectId={projectId} sprint={target} onClose={close} />
      )}
      {modal === 'delete' && target && (
        <DeleteSprintModal
          projectId={projectId}
          sprint={target}
          ticketCount={ticketCount(target.id)}
          onClose={close}
        />
      )}
      {modal === 'start' && target && (
        <StartSprintModal
          projectId={projectId}
          sprint={target}
          ticketCount={ticketCount(target.id)}
          onClose={close}
        />
      )}
      {modal === 'complete' && target && (
        <CompleteSprintModal
          projectId={projectId}
          sprint={target}
          openTicketCount={openTicketCount(target.id)}
          onClose={close}
        />
      )}
    </div>
  );
}
