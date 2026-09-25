'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { BacklogTicketRow } from './BacklogTicketRow';
import { useStartSprint, useCompleteSprint } from '@/features/sprints/hooks';
import type { Ticket } from '../types';
import type { Sprint } from '@/features/sprints/types';

const STATUS_STYLES: Record<Sprint['status'], { bg: string; color: string; label: string }> = {
  planned:   { bg: '#DEEBFF', color: '#0052CC', label: 'Planned' },
  active:    { bg: '#E3FCEF', color: '#006644', label: 'Active'  },
  completed: { bg: '#F4F5F7', color: '#6B778C', label: 'Done'    },
};

export function BacklogSprintSection({
  sprint,
  tickets,
  projectId,
  onAddClick,
  canManageSprints = true,
  canManageTickets = true,
}: {
  sprint: Sprint;
  tickets: Ticket[];
  projectId: string;
  onAddClick: () => void;
  canManageSprints?: boolean;
  canManageTickets?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const { mutate: start, isPending: starting }     = useStartSprint(projectId);
  const { mutate: complete, isPending: completing } = useCompleteSprint(projectId);

  const { bg, color, label } = STATUS_STYLES[sprint.status];

  return (
    <div className="mb-3">
      {/* Header */}
      <div
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#FAFBFC] border border-[#DFE1E6] rounded-t cursor-pointer select-none"
        style={{ borderBottomLeftRadius: open ? 0 : undefined, borderBottomRightRadius: open ? 0 : undefined }}
      >
        {open
          ? <ChevronDown size={14} className="text-[#6B778C] shrink-0" />
          : <ChevronRight size={14} className="text-[#6B778C] shrink-0" />
        }
        <span className="text-[13px] font-semibold text-[#172B4D]">{sprint.name}</span>
        <span
          style={{ background: bg, color }}
          className="text-[11px] font-medium rounded px-1.5 py-0.5"
        >
          {label}
        </span>
        <span className="text-[12px] text-[#6B778C] ml-auto mr-2">{tickets.length} issues</span>

        {canManageSprints && sprint.status === 'planned' && (
          <button
            onClick={e => { e.stopPropagation(); start(sprint.id); }}
            disabled={starting}
            className="px-2.5 py-1 rounded border border-[#DFE1E6] text-[11px] font-medium text-[#172B4D] hover:bg-[#DEEBFF] disabled:opacity-60 transition-colors"
          >
            {starting ? 'Starting…' : 'Start sprint'}
          </button>
        )}
        {canManageSprints && sprint.status === 'active' && (
          <button
            onClick={e => { e.stopPropagation(); complete(sprint.id); }}
            disabled={completing}
            className="px-2.5 py-1 rounded bg-[#5B6AF0] text-[11px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            {completing ? 'Completing…' : 'Complete sprint'}
          </button>
        )}
      </div>

      {/* Rows */}
      {open && (
        <div className="bg-white border border-t-0 border-[#DFE1E6] rounded-b">
          {tickets.length === 0 ? (
            <p className="px-3.5 py-3 text-[13px] text-[#6B778C]">No issues in this sprint.</p>
          ) : (
            tickets.map(t => (
              <BacklogTicketRow key={t.id} ticket={t} projectId={projectId} />
            ))
          )}
          {canManageTickets && (
            <button
              onClick={onAddClick}
              className="flex items-center gap-1.5 w-full px-3.5 py-2.5 text-[12px] text-[#6B778C] hover:text-[#5B6AF0] border-t border-[#F4F5F7] bg-transparent transition-colors"
            >
              <Plus size={12} /> Create issue
            </button>
          )}
        </div>
      )}
    </div>
  );
}
