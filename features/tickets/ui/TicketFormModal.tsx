'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useCreateTicket, useUpdateTicket, useTickets } from '../hooks';
import { useSprints } from '@/features/sprints/hooks';
import { useLabels } from '@/features/labels/hooks';
import { useProjectMembers } from '@/features/projects/hooks';
import { LabelPill } from '@/features/labels/ui/LabelPill';
import {
  FIBONACCI_POINTS,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
  TICKET_TYPE_LABELS,
  type CreateTicketPayload,
  type Ticket,
  type TicketPriority,
  type TicketStatus,
  type TicketType,
} from '../types';

const FIELD = 'rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] w-full bg-white';

function Field({ label, required, error, children }: {
  label: string; required?: boolean; error?: string; children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-[13px] font-medium text-[#172B4D]">
        {label}{required && <span className="text-[#BF2600] ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-[11px] text-[#BF2600]">{error}</p>}
    </div>
  );
}

export function TicketFormModal({ projectId, ticket, initial, onClose }: {
  projectId: string;
  ticket?: Ticket;
  // sprint_id: string = pre-select that sprint; null = explicitly backlog (no auto-select); undefined = auto-select active sprint
  initial?: { status?: TicketStatus; sprint_id?: string | null };
  onClose: () => void;
}) {
  const isEdit = !!ticket;

  const [title, setTitle]             = useState(ticket?.title ?? '');
  const [description, setDescription] = useState(ticket?.description ?? '');
  const [type, setType]               = useState<TicketType>(ticket?.type ?? 'task');
  const [status, setStatus]           = useState<TicketStatus>(ticket?.status ?? initial?.status ?? 'to_do');
  const [priority, setPriority]       = useState<TicketPriority>(ticket?.priority ?? 'medium');
  const [points, setPoints]           = useState<string>(ticket?.story_points?.toString() ?? '');
  const [assigneeId, setAssigneeId]   = useState<string>(ticket?.assignee?.id ?? '');
  const [sprintId, setSprintId]       = useState<string>(ticket?.sprint?.id ?? initial?.sprint_id ?? '');
  const [labelIds, setLabelIds]       = useState<string[]>(ticket?.labels.map(l => l.id) ?? []);
  const [parentId, setParentId]       = useState<string>(ticket?.parent ?? '');
  const [titleErr, setTitleErr]       = useState('');

  const { data: sprintsData }  = useSprints(projectId);
  const { data: labelsData }   = useLabels(projectId);
  const { data: membersData }  = useProjectMembers(projectId);
  const { data: ticketsData }  = useTickets(projectId);

  const sprints = sprintsData?.items ?? [];
  const activeSprint = sprints.find(s => s.status === 'active');

  // Auto-select active sprint only when no explicit sprint context was provided (sprint_id === undefined)
  // sprint_id === null means "explicitly backlog"; sprint_id === string means "pre-selected sprint"
  useEffect(() => {
    if (!isEdit && initial?.sprint_id === undefined && activeSprint && !sprintId) {
      setSprintId(activeSprint.id);
    }
  }, [activeSprint?.id]);
  const labels  = labelsData?.items  ?? [];
  const members = membersData?.items ?? [];
  // Exclude subtasks (can't be parents) and the ticket being edited
  const parentCandidates = (ticketsData?.items ?? []).filter(
    t => t.type !== 'subtask' && t.id !== ticket?.id,
  );

  const { mutate: create, isPending: creating } = useCreateTicket(projectId);
  const { mutate: update, isPending: updating } = useUpdateTicket(projectId);
  const isPending = creating || updating;

  const isSubtask = type === 'subtask';

  const toggleLabel = (id: string) =>
    setLabelIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const submit = () => {
    if (!title.trim()) { setTitleErr('Title is required'); return; }

    const payload: CreateTicketPayload = {
      type,
      title:       title.trim(),
      description: description.trim(),
      status,
      priority,
      assignee_id: assigneeId || null,
      sprint_id:   sprintId   || null,
      label_ids:   labelIds,
      story_points: (!isSubtask && points !== '') ? Number(points) : null,
      parent_id:   parentId   || null,
    };

    if (isEdit) {
      update({ ticketId: ticket.id, data: payload }, { onSuccess: onClose });
    } else {
      create(payload, { onSuccess: onClose });
    }
  };

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); submit(); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DFE1E6] shrink-0">
          <h2 className="text-[17px] font-semibold text-[#172B4D]">
            {isEdit ? 'Edit ticket' : 'Create ticket'}
          </h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-[#F4F5F7] text-[#6B778C] transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
          <Field label="Title" required error={titleErr}>
            <input
              value={title}
              onChange={e => { setTitle(e.target.value); setTitleErr(''); }}
              placeholder="Short, descriptive title"
              autoFocus
              className={FIELD}
            />
          </Field>

          {/* Type + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type">
              <select value={type} onChange={e => setType(e.target.value as TicketType)} className={FIELD}>
                {(Object.entries(TICKET_TYPE_LABELS) as [TicketType, string][]).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </Field>
            <Field label="Priority">
              <select value={priority} onChange={e => setPriority(e.target.value as TicketPriority)} className={FIELD}>
                {(Object.entries(TICKET_PRIORITY_LABELS) as [TicketPriority, string][]).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Status + Story points */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Status">
              <select value={status} onChange={e => setStatus(e.target.value as TicketStatus)} className={FIELD}>
                {(Object.entries(TICKET_STATUS_LABELS) as [TicketStatus, string][]).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </Field>
            <Field label={`Story points${isSubtask ? ' (n/a for sub-tasks)' : ''}`}>
              <select
                value={points}
                onChange={e => setPoints(e.target.value)}
                disabled={isSubtask}
                className={`${FIELD} disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <option value="">—</option>
                {FIBONACCI_POINTS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
          </div>

          {/* Assignee + Sprint */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Assignee">
              <select value={assigneeId} onChange={e => setAssigneeId(e.target.value)} className={FIELD}>
                <option value="">Unassigned</option>
                {members.map(m => (
                  <option key={m.user.id} value={m.user.id}>
                    {m.user.first_name} {m.user.last_name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sprint">
              <select value={sprintId} onChange={e => setSprintId(e.target.value)} className={FIELD}>
                <option value="">Backlog</option>
                {sprints.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </Field>
          </div>

          {/* Parent ticket */}
          <Field label="Parent ticket">
            <select value={parentId} onChange={e => setParentId(e.target.value)} className={FIELD}>
              <option value="">None</option>
              {parentCandidates.map(t => (
                <option key={t.id} value={t.id}>
                  #{t.number} {t.title}
                </option>
              ))}
            </select>
          </Field>

          {/* Labels */}
          {labels.length > 0 && (
            <Field label="Labels">
              <div className="flex flex-wrap gap-1.5 p-2 rounded border border-[#DFE1E6] min-h-[38px]">
                {labels.map(l => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => toggleLabel(l.id)}
                    className={`transition-all rounded ${labelIds.includes(l.id) ? 'ring-2 ring-[#5B6AF0] ring-offset-1' : 'opacity-50 hover:opacity-80'}`}
                  >
                    <LabelPill name={l.name} color={l.color} size="sm" />
                  </button>
                ))}
              </div>
            </Field>
          )}

          {/* Description */}
          <Field label="Description">
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={4}
              placeholder="Add more detail…"
              className={`${FIELD} resize-none`}
            />
          </Field>
        </form>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-6 py-4 border-t border-[#DFE1E6] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={isPending}
            className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create ticket'}
          </button>
        </div>
      </div>
    </div>
  );
}
