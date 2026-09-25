'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

import { useBoard, useUpdateTicket } from '@/features/tickets/hooks';
import { useProject, useProjectMembers } from '@/features/projects/hooks';
import { BoardColumn } from '@/features/tickets/ui/BoardColumn';
import { useProjectPermissions } from '@/features/permissions/hooks';
import { TicketFormModal } from '@/features/tickets/ui/TicketFormModal';
import type { PaginatedTicketMinimal, TicketMinimal, TicketStatus, TicketType, TicketPriority } from '@/features/tickets/types';

const COLUMNS: { id: TicketStatus; label: string }[] = [
  { id: 'to_do',       label: 'To Do' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'done',        label: 'Done' },
];

export default function BoardPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();

  const qc = useQueryClient();

  const { data: boardData, isLoading } = useBoard(projectId);
  const { data: project }              = useProject(projectId);
  const { data: membersData }          = useProjectMembers(projectId);
  const { mutate: updateTicket }       = useUpdateTicket(projectId);
  const { canManageTickets }           = useProjectPermissions(projectId);

  const [typeFilter, setTypeFilter]         = useState<TicketType | ''>('');
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | ''>('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [createStatus, setCreateStatus]     = useState<TicketStatus | null>(null);
  const [draggingId, setDraggingId]         = useState<string | null>(null);

  const allTickets: TicketMinimal[] = boardData?.items ?? [];
  const members = membersData?.items ?? [];
  const projectKey = project?.key ?? '';

  function handleDrop(targetStatus: TicketStatus) {
    if (!draggingId) return;
    const ticket = allTickets.find(t => t.id === draggingId);
    if (!ticket || ticket.status === targetStatus) { setDraggingId(null); return; }

    // Optimistic update — move card instantly in the cache
    qc.setQueryData(
      ['tickets', 'board', projectId],
      (old: PaginatedTicketMinimal | undefined) => old
        ? { ...old, items: old.items.map(t => t.id === draggingId ? { ...t, status: targetStatus } : t) }
        : old,
    );

    updateTicket({ ticketId: draggingId, data: { status: targetStatus } });
    setDraggingId(null);
  }

  const filtered = allTickets.filter(t =>
    (!typeFilter     || t.type === typeFilter) &&
    (!priorityFilter || t.priority === priorityFilter) &&
    (!assigneeFilter || t.assignee?.id === assigneeFilter),
  );

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F4F5F7]">
        <Loader2 size={28} className="animate-spin text-[#5B6AF0]" />
      </div>
    );
  }

  const SELECT = 'rounded border border-[#DFE1E6] px-2.5 py-1.5 text-[12px] text-[#172B4D] bg-white outline-none focus:border-[#5B6AF0] transition-colors cursor-pointer';

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-[#F4F5F7]">
      {/* Top bar */}
      <div className="bg-white border-b border-[#DFE1E6] px-5 py-3 flex items-center gap-3 flex-shrink-0 flex-wrap">
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value as TicketType | '')} className={SELECT}>
          <option value="">All types</option>
          <option value="epic">Epic</option>
          <option value="story">Story</option>
          <option value="task">Task</option>
          <option value="bug">Bug</option>
          <option value="subtask">Sub-task</option>
        </select>

        <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value as TicketPriority | '')} className={SELECT}>
          <option value="">All priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <select value={assigneeFilter} onChange={e => setAssigneeFilter(e.target.value)} className={SELECT}>
          <option value="">All assignees</option>
          {members.map(m => (
            <option key={m.user.id} value={m.user.id}>
              {m.user.first_name} {m.user.last_name}
            </option>
          ))}
        </select>

        <span className="text-[12px] text-[#6B778C] ml-auto">
          Active sprint · {allTickets.length} tickets
        </span>
      </div>

      {/* Board */}
      {allTickets.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-[#6B778C]">
          <p className="text-[14px] mb-1">No active sprint</p>
          <p className="text-[12px]">Start a sprint from the Backlog to see tickets here.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-x-auto p-5" onDragEnd={() => setDraggingId(null)}>
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', minWidth: 'max-content' }}>
            {COLUMNS.map(col => (
              <BoardColumn
                key={col.id}
                status={col.id}
                label={col.label}
                tickets={filtered.filter(t => t.status === col.id)}
                projectKey={projectKey}
                draggingId={draggingId}
                canManage={canManageTickets}
                onCardClick={id => router.push(`/app/projects/${projectId}/tickets/${id}`)}
                onCardDragStart={id => setDraggingId(id)}
                onDrop={handleDrop}
                onAddClick={() => setCreateStatus(col.id)}
              />
            ))}
          </div>
        </div>
      )}

      {createStatus && canManageTickets && (
        <TicketFormModal
          projectId={projectId}
          initial={{ status: createStatus }}
          onClose={() => setCreateStatus(null)}
        />
      )}
    </div>
  );
}
