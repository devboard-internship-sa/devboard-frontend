'use client';

import { X } from 'lucide-react';
import { LabelPill } from '@/features/labels/ui/LabelPill';
import { TicketAllAttachmentsPanel } from './TicketAllAttachmentsPanel';
import { useAttachLabel, useDetachLabel, useUpdateTicket, useTickets } from '@/features/tickets/hooks';
import { useProjectPermissions } from '@/features/permissions/hooks';
import { useSprints } from '@/features/sprints/hooks';
import { useLabels } from '@/features/labels/hooks';
import { useProjectMembers } from '@/features/projects/hooks';
import {
  FIBONACCI_POINTS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  TICKET_TYPE_LABELS,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
  type TicketType,
} from '@/features/tickets/types';

const SELECT =
  'w-full rounded border border-[#DFE1E6] px-2.5 py-1.5 text-[13px] text-[#172B4D] bg-white outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-[#FAFBFC]';

function SideField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-[10px] font-semibold text-[#6B778C] uppercase tracking-wider">{label}</p>
      {children}
    </div>
  );
}

export function TicketDetailSidebar({
  ticket,
  projectId,
  onDelete,
}: {
  ticket: Ticket;
  projectId: string;
  onDelete: () => void;
}) {
  const { data: sprintsData } = useSprints(projectId);
  const { data: labelsData }  = useLabels(projectId);
  const { data: membersData } = useProjectMembers(projectId);
  const { data: ticketsData } = useTickets(projectId);

  const { mutate: update }       = useUpdateTicket(projectId);
  const { mutate: attachLabel }  = useAttachLabel(projectId, ticket.id);
  const { mutate: detachLabel }  = useDetachLabel(projectId, ticket.id);
  const { canManageTickets }     = useProjectPermissions(projectId);

  const sprints = sprintsData?.items ?? [];
  const labels  = labelsData?.items  ?? [];
  const members = membersData?.items ?? [];
  const parentCandidates = (ticketsData?.items ?? []).filter(
    t => t.type !== 'subtask' && t.id !== ticket.id,
  );

  function upd(data: Record<string, unknown>) {
    update({ ticketId: ticket.id, data });
  }

  const unattachedLabels = labels.filter(l => !ticket.labels.some(tl => tl.id === l.id));

  return (
    <div className="bg-white rounded-lg border border-[#DFE1E6] p-4 flex flex-col gap-4">
      {/* Delete */}
      {canManageTickets && (
        <div className="pb-3 border-b border-[#F4F5F7]">
          <button
            onClick={onDelete}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-[#FFEBE6] text-[12px] font-medium text-[#BF2600] hover:bg-[#FFEBE6] transition-colors"
          >
            Delete ticket
          </button>
        </div>
      )}

      <SideField label="Status">
        <select
          value={ticket.status}
          onChange={e => upd({ status: e.target.value })}
          disabled={!canManageTickets}
          className={SELECT}
        >
          {(Object.entries(TICKET_STATUS_LABELS) as [TicketStatus, string][]).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </SideField>

      <SideField label="Priority">
        <select
          value={ticket.priority}
          onChange={e => upd({ priority: e.target.value })}
          disabled={!canManageTickets}
          className={SELECT}
        >
          {(Object.entries(TICKET_PRIORITY_LABELS) as [TicketPriority, string][]).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </SideField>

      <SideField label="Type">
        <select
          value={ticket.type}
          onChange={e => upd({ type: e.target.value })}
          disabled={!canManageTickets}
          className={SELECT}
        >
          {(Object.entries(TICKET_TYPE_LABELS) as [TicketType, string][]).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </SideField>

      <SideField label="Assignee">
        <select
          value={ticket.assignee?.id ?? ''}
          onChange={e => upd({ assignee_id: e.target.value || null })}
          disabled={!canManageTickets}
          className={SELECT}
        >
          <option value="">Unassigned</option>
          {members.map(m => (
            <option key={m.user.id} value={m.user.id}>
              {m.user.first_name} {m.user.last_name}
            </option>
          ))}
        </select>
      </SideField>

      <SideField label="Sprint">
        <select
          value={ticket.sprint?.id ?? ''}
          onChange={e => upd({ sprint_id: e.target.value || null })}
          disabled={!canManageTickets}
          className={SELECT}
        >
          <option value="">Backlog</option>
          {sprints.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </SideField>

      <SideField label="Parent ticket">
        <select
          value={ticket.parent ?? ''}
          onChange={e => upd({ parent_id: e.target.value || null })}
          disabled={!canManageTickets}
          className={SELECT}
        >
          <option value="">None</option>
          {parentCandidates.map(t => (
            <option key={t.id} value={t.id}>#{t.number} {t.title}</option>
          ))}
        </select>
      </SideField>

      <SideField label="Story points">
        <select
          value={ticket.story_points?.toString() ?? ''}
          disabled={!canManageTickets || ticket.type === 'subtask'}
          onChange={e => upd({ story_points: e.target.value ? Number(e.target.value) : null })}
          className={SELECT}
        >
          <option value="">—</option>
          {FIBONACCI_POINTS.map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </SideField>

      <SideField label="Labels">
        {ticket.labels.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-1">
            {ticket.labels.map(l => (
              <span key={l.id} className="group inline-flex items-center gap-0.5">
                <LabelPill name={l.name} color={l.color} size="sm" />
                {canManageTickets && (
                  <button
                    onClick={() => detachLabel(l.id)}
                    className="opacity-0 group-hover:opacity-100 text-[#6B778C] hover:text-[#BF2600] transition-opacity ml-0.5"
                    title="Remove"
                  >
                    <X size={10} />
                  </button>
                )}
              </span>
            ))}
          </div>
        )}
        {canManageTickets && unattachedLabels.length > 0 && (
          <select
            value=""
            onChange={e => { if (e.target.value) attachLabel(e.target.value); }}
            className={SELECT}
          >
            <option value="">+ Add label</option>
            {unattachedLabels.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
        )}
      </SideField>

      <SideField label="Attachments">
        <TicketAllAttachmentsPanel ticketId={ticket.id} canManageTickets={canManageTickets} />
      </SideField>

      {/* Timestamps */}
      <div className="pt-3 border-t border-[#F4F5F7] flex flex-col gap-1">
        {ticket.created_by && (
          <p className="text-[11px] text-[#6B778C]">
            Created by{' '}
            <span className="font-medium text-[#172B4D]">
              {ticket.created_by.first_name} {ticket.created_by.last_name}
            </span>
          </p>
        )}
        <p className="text-[11px] text-[#6B778C]">
          Updated {new Date(ticket.updated_at).toLocaleDateString()}
        </p>
        {ticket.closed_at && (
          <p className="text-[11px] text-[#6B778C]">
            Closed {new Date(ticket.closed_at).toLocaleDateString()}
          </p>
        )}
      </div>
    </div>
  );
}
