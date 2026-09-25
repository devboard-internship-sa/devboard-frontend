'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { ChevronDown, ChevronRight, Loader2, Plus } from 'lucide-react';

import { useTickets } from '@/features/tickets/hooks';
import { useSprints } from '@/features/sprints/hooks';
import { useProjectPermissions } from '@/features/permissions/hooks';
import { BacklogSprintSection } from '@/features/tickets/ui/BacklogSprintSection';
import { BacklogTicketRow } from '@/features/tickets/ui/BacklogTicketRow';
import { TicketFormModal } from '@/features/tickets/ui/TicketFormModal';
import type { TicketStatus } from '@/features/tickets/types';

export default function BacklogPage() {
  const { projectId } = useParams<{ projectId: string }>();

  const { data: ticketsData, isLoading: ticketsLoading } = useTickets(projectId);
  const { data: sprintsData, isLoading: sprintsLoading } = useSprints(projectId);
  const { canManageTickets, canManageSprints } = useProjectPermissions(projectId);

  const [backlogOpen, setBacklogOpen] = useState(true);
  // createFor: sprint id (to pre-fill sprint), 'backlog' (no sprint), or null (closed)
  const [createFor, setCreateFor] = useState<string | null>(null);

  const allTickets = ticketsData?.items ?? [];
  const sprints    = sprintsData?.items ?? [];

  // Group tickets by sprint id; null → backlog
  const bySprintId = new Map<string | null, typeof allTickets>();
  for (const t of allTickets) {
    const key = t.sprint?.id ?? null;
    if (!bySprintId.has(key)) bySprintId.set(key, []);
    bySprintId.get(key)!.push(t);
  }
  const backlogTickets = bySprintId.get(null) ?? [];

  const isLoading = ticketsLoading || sprintsLoading;

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F4F5F7]">
        <Loader2 size={28} className="animate-spin text-[#5B6AF0]" />
      </div>
    );
  }

  const createInitial: { status?: TicketStatus; sprint_id?: string | null } =
    createFor === 'backlog' ? { sprint_id: null } : { sprint_id: createFor ?? undefined };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F5F7]">
      <div className="p-5 lg:p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <h1 className="text-[16px] font-semibold text-[#172B4D]">Backlog</h1>
          {canManageTickets && (
            <button
              onClick={() => setCreateFor('backlog')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#5B6AF0] text-white text-[12px] font-medium hover:bg-[#4A59DF] transition-colors"
            >
              <Plus size={13} /> New issue
            </button>
          )}
        </div>

        {/* Sprint sections */}
        {sprints.length === 0 && allTickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#6B778C]">
            <p className="text-[14px] mb-1">No sprints or tickets yet.</p>
            <p className="text-[12px]">Create a sprint and add issues to get started.</p>
          </div>
        ) : (
          <>
            {sprints.map(sprint => (
              <BacklogSprintSection
                key={sprint.id}
                sprint={sprint}
                tickets={bySprintId.get(sprint.id) ?? []}
                projectId={projectId}
                onAddClick={() => setCreateFor(sprint.id)}
                canManageSprints={canManageSprints}
                canManageTickets={canManageTickets}
              />
            ))}

            {/* Backlog (unscheduled) section */}
            <div className="mb-3">
              <div
                onClick={() => setBacklogOpen(o => !o)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#FAFBFC] border border-[#DFE1E6] cursor-pointer select-none"
                style={{
                  borderRadius: backlogOpen ? '4px 4px 0 0' : 4,
                }}
              >
                {backlogOpen
                  ? <ChevronDown size={14} className="text-[#6B778C] shrink-0" />
                  : <ChevronRight size={14} className="text-[#6B778C] shrink-0" />
                }
                <span className="text-[13px] font-semibold text-[#172B4D]">Backlog</span>
                <span className="text-[12px] text-[#6B778C] ml-auto">
                  {backlogTickets.length} issues
                </span>
              </div>

              {backlogOpen && (
                <div className="bg-white border border-t-0 border-[#DFE1E6] rounded-b">
                  {backlogTickets.length === 0 ? (
                    <p className="px-3.5 py-3 text-[13px] text-[#6B778C]">No unscheduled issues.</p>
                  ) : (
                    backlogTickets.map(t => (
                      <BacklogTicketRow key={t.id} ticket={t} projectId={projectId} />
                    ))
                  )}
                  {canManageTickets && (
                    <button
                      onClick={() => setCreateFor('backlog')}
                      className="flex items-center gap-1.5 w-full px-3.5 py-2.5 text-[12px] text-[#6B778C] hover:text-[#5B6AF0] border-t border-[#F4F5F7] bg-transparent transition-colors"
                    >
                      <Plus size={12} /> Create issue
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {createFor !== null && (
        <TicketFormModal
          projectId={projectId}
          initial={createInitial}
          onClose={() => setCreateFor(null)}
        />
      )}
    </div>
  );
}
