'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Edit2, Loader2, Plus, Search, Ticket as TicketIcon, Trash2 } from 'lucide-react';

import { useTickets } from '@/features/tickets/hooks';
import { useSprints } from '@/features/sprints/hooks';
import { useLabels } from '@/features/labels/hooks';
import { useProjectMembers } from '@/features/projects/hooks';
import { Pagination } from '@/components/ui/Pagination';

import { TicketFormModal } from '@/features/tickets/ui/TicketFormModal';
import { DeleteTicketModal } from '@/features/tickets/ui/DeleteTicketModal';
import { TicketTypeBadge } from '@/features/tickets/ui/TicketTypeBadge';
import { TicketStatusBadge } from '@/features/tickets/ui/TicketStatusBadge';
import { TicketPriorityBadge } from '@/features/tickets/ui/TicketPriorityBadge';
import { LabelPill } from '@/features/labels/ui/LabelPill';

import { useProjectPermissions } from '@/features/permissions/hooks';
import type {
  Ticket,
  TicketFilters,
  TicketPriority,
  TicketStatus,
  TicketType,
} from '@/features/tickets/types';

const SELECT =
  'rounded border border-[#DFE1E6] px-2.5 py-1.5 text-[12px] text-[#172B4D] outline-none focus:border-[#5B6AF0] bg-white';

const LIMIT = 20;

export default function TicketsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const [filters, setFilters]           = useState<TicketFilters>({});
  const [offset, setOffset]             = useState(0);
  const [createOpen, setCreateOpen]     = useState(false);
  const [editTarget, setEditTarget]     = useState<Ticket | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Ticket | null>(null);

  const { data, isLoading }   = useTickets(projectId, { ...filters, limit: LIMIT, offset });
  const { data: sprintsData } = useSprints(projectId);
  const { data: labelsData }  = useLabels(projectId);
  const { data: membersData } = useProjectMembers(projectId);
  const { canManageTickets }  = useProjectPermissions(projectId);

  const sprints = sprintsData?.items ?? [];
  const members = membersData?.items ?? [];

  // Client-side text search on top of server-filtered results
  const allTickets = data?.items ?? [];
  const tickets = filters.search
    ? allTickets.filter(t =>
        t.title.toLowerCase().includes(filters.search!.toLowerCase()) ||
        `${t.project.key}-${t.number}`.toLowerCase().includes(filters.search!.toLowerCase()),
      )
    : allTickets;

  const set = <K extends keyof TicketFilters>(key: K, value: TicketFilters[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setOffset(0);
  };

  const hasActiveFilters =
    filters.status || filters.type || filters.priority ||
    filters.assignee_id || filters.sprint_id || filters.search;

  return (
    <div className="flex-1 overflow-y-auto p-8">
      {/* Back */}
      <button
        onClick={() => router.push(`/app/projects/${projectId}`)}
        className="flex items-center gap-1.5 text-[13px] text-[#6B778C] hover:text-[#172B4D] mb-5 transition-colors"
      >
        <ArrowLeft size={14} /> Back to project
      </button>

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <TicketIcon size={18} className="text-[#5B6AF0]" />
          <h1 className="text-[20px] font-semibold text-[#172B4D]">Tickets</h1>
          {data && (
            <span className="ml-1 text-[13px] text-[#6B778C]">
              {data.total} total
            </span>
          )}
        </div>
        {canManageTickets && (
          <button
            onClick={() => setCreateOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] transition-colors"
          >
            <Plus size={14} /> New ticket
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-4 items-center">
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#6B778C]" />
          <input
            value={filters.search ?? ''}
            onChange={e => set('search', e.target.value)}
            placeholder="Search tickets…"
            className="rounded border border-[#DFE1E6] pl-7 pr-3 py-1.5 text-[12px] outline-none focus:border-[#5B6AF0] w-48"
          />
        </div>

        <select
          className={SELECT}
          value={filters.status ?? ''}
          onChange={e => set('status', e.target.value as TicketStatus | '')}
        >
          <option value="">All statuses</option>
          <option value="to_do">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select
          className={SELECT}
          value={filters.type ?? ''}
          onChange={e => set('type', e.target.value as TicketType | '')}
        >
          <option value="">All types</option>
          <option value="epic">Epic</option>
          <option value="story">Story</option>
          <option value="task">Task</option>
          <option value="bug">Bug</option>
          <option value="subtask">Sub-task</option>
        </select>

        <select
          className={SELECT}
          value={filters.priority ?? ''}
          onChange={e => set('priority', e.target.value as TicketPriority | '')}
        >
          <option value="">All priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        {members.length > 0 && (
          <select
            className={SELECT}
            value={filters.assignee_id ?? ''}
            onChange={e => set('assignee_id', e.target.value)}
          >
            <option value="">All assignees</option>
            {members.map(m => (
              <option key={m.user.id} value={m.user.id}>
                {m.user.first_name} {m.user.last_name}
              </option>
            ))}
          </select>
        )}

        {sprints.length > 0 && (
          <select
            className={SELECT}
            value={filters.sprint_id ?? ''}
            onChange={e => set('sprint_id', e.target.value)}
          >
            <option value="">All sprints</option>
            {sprints.map(s => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        )}

        {hasActiveFilters && (
          <button
            onClick={() => { setFilters({}); setOffset(0); }}
            className="text-[12px] text-[#5B6AF0] hover:underline ml-1"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-[#DFE1E6] overflow-hidden">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={24} className="animate-spin text-[#5B6AF0]" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <TicketIcon size={32} className="text-[#DFE1E6]" />
            <p className="text-[13px] text-[#6B778C]">
              {(data?.total ?? 0) === 0 ? 'No tickets yet.' : 'No tickets match your filters.'}
            </p>
            {(data?.total ?? 0) === 0 && canManageTickets && (
              <button
                onClick={() => setCreateOpen(true)}
                className="text-[13px] text-[#5B6AF0] hover:underline"
              >
                Create your first ticket
              </button>
            )}
          </div>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-[#DFE1E6] bg-[#FAFBFC]">
                {['', 'Key', 'Summary', 'Status', 'Priority', 'Assignee', 'Sprint', 'Pts', 'Actions'].map(h => (
                  <th
                    key={h}
                    className="px-3 py-2.5 text-left text-[11px] font-semibold text-[#6B778C] whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tickets.map(ticket => (
                <tr
                  key={ticket.id}
                  onClick={() => router.push(`/app/projects/${projectId}/tickets/${ticket.id}`)}
                  className="border-b border-[#DFE1E6] last:border-0 hover:bg-[#FAFBFC] transition-colors cursor-pointer"
                >
                  {/* Type badge */}
                  <td className="px-3 py-3 w-8">
                    <TicketTypeBadge type={ticket.type} />
                  </td>

                  {/* Key */}
                  <td className="px-3 py-3 w-24">
                    <span className="text-[12px] font-mono text-[#5B6AF0] whitespace-nowrap">
                      {ticket.project.key}-{ticket.number}
                    </span>
                  </td>

                  {/* Summary + labels */}
                  <td className="px-3 py-3 max-w-xs">
                    <p className="text-[13px] font-medium text-[#172B4D] truncate leading-snug">
                      {ticket.title}
                    </p>
                    {ticket.labels.length > 0 && (
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {ticket.labels.slice(0, 4).map(l => (
                          <LabelPill key={l.id} name={l.name} color={l.color} size="sm" />
                        ))}
                      </div>
                    )}
                  </td>

                  {/* Status */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    <TicketStatusBadge status={ticket.status} />
                  </td>

                  {/* Priority */}
                  <td className="px-3 py-3 whitespace-nowrap">
                    <TicketPriorityBadge priority={ticket.priority} />
                  </td>

                  {/* Assignee */}
                  <td className="px-3 py-3">
                    {ticket.assignee ? (
                      <span className="text-[12px] text-[#172B4D] whitespace-nowrap">
                        {ticket.assignee.first_name} {ticket.assignee.last_name}
                      </span>
                    ) : (
                      <span className="text-[12px] text-[#6B778C]">—</span>
                    )}
                  </td>

                  {/* Sprint */}
                  <td className="px-3 py-3">
                    <span className="text-[12px] text-[#6B778C] whitespace-nowrap">
                      {ticket.sprint?.name ?? '—'}
                    </span>
                  </td>

                  {/* Story points */}
                  <td className="px-3 py-3 w-10 text-center">
                    <span className="text-[12px] text-[#6B778C]">
                      {ticket.story_points ?? '—'}
                    </span>
                  </td>

                  {/* Actions — stop row click propagation */}
                  <td className="px-3 py-3" onClick={e => e.stopPropagation()}>
                    {canManageTickets && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => setEditTarget(ticket)}
                          className="flex items-center gap-1 px-2 py-1 rounded border border-[#DFE1E6] text-[11px] text-[#172B4D] hover:bg-[#F4F5F7] transition-colors"
                        >
                          <Edit2 size={10} /> Edit
                        </button>
                        <button
                          onClick={() => setDeleteTarget(ticket)}
                          className="flex items-center gap-1 px-2 py-1 rounded border border-[#FFEBE6] text-[11px] text-[#BF2600] hover:bg-[#FFEBE6] transition-colors"
                        >
                          <Trash2 size={10} /> Delete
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

      {/* Pagination */}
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

      {/* Modals */}
      {createOpen && (
        <TicketFormModal projectId={projectId} onClose={() => setCreateOpen(false)} />
      )}
      {editTarget && (
        <TicketFormModal
          projectId={projectId}
          ticket={editTarget}
          onClose={() => setEditTarget(null)}
        />
      )}
      {deleteTarget && (
        <DeleteTicketModal
          projectId={projectId}
          ticket={deleteTarget}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
