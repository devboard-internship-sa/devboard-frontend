'use client';

import { useState } from 'react';
import { Check, Edit2, X } from 'lucide-react';
import { LabelPill } from '@/features/labels/ui/LabelPill';
import { TicketTypeBadge } from './TicketTypeBadge';
import { TicketPriorityBadge } from './TicketPriorityBadge';
import { useUpdateTicket } from '@/features/tickets/hooks';
import type { Ticket } from '@/features/tickets/types';

export function TicketDetailMain({
  ticket,
  projectId,
  canManage = true,
}: {
  ticket: Ticket;
  projectId: string;
  canManage?: boolean;
}) {
  const { mutate: update, isPending } = useUpdateTicket(projectId);

  const [editTitle, setEditTitle] = useState(false);
  const [titleVal, setTitleVal]   = useState(ticket.title);
  const [editDesc, setEditDesc]   = useState(false);
  const [descVal, setDescVal]     = useState(ticket.description ?? '');

  const ticketKey = `${ticket.project.key}-${ticket.number}`;

  function saveTitle() {
    if (titleVal.trim() && titleVal.trim() !== ticket.title) {
      update({ ticketId: ticket.id, data: { title: titleVal.trim() } });
    }
    setEditTitle(false);
  }

  function saveDesc() {
    update({ ticketId: ticket.id, data: { description: descVal } });
    setEditDesc(false);
  }

  return (
    <div className="bg-white rounded-lg border border-[#DFE1E6] p-6 flex flex-col gap-4">
      {/* Key + type + priority row */}
      <div className="flex items-center gap-2.5">
        <TicketTypeBadge type={ticket.type} showLabel />
        <span className="text-[12px] font-mono text-[#5B6AF0] font-semibold">{ticketKey}</span>
        <span className="text-[#DFE1E6]">·</span>
        <TicketPriorityBadge priority={ticket.priority} />
      </div>

      {/* Title */}
      {editTitle ? (
        <div className="flex gap-2">
          <input
            value={titleVal}
            onChange={e => setTitleVal(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') saveTitle();
              if (e.key === 'Escape') { setEditTitle(false); setTitleVal(ticket.title); }
            }}
            autoFocus
            className="flex-1 rounded border border-[#DFE1E6] px-3 py-2 text-[18px] font-semibold text-[#172B4D] outline-none focus:border-[#5B6AF0]"
          />
          <button
            onClick={saveTitle}
            disabled={isPending}
            className="p-2 rounded bg-[#5B6AF0] text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            <Check size={15} />
          </button>
          <button
            onClick={() => { setEditTitle(false); setTitleVal(ticket.title); }}
            className="p-2 rounded border border-[#DFE1E6] text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
          >
            <X size={15} />
          </button>
        </div>
      ) : (
        <div className="flex items-start gap-2 group">
          <h1 className="flex-1 text-[18px] font-semibold text-[#172B4D] leading-snug">
            {ticket.title}
          </h1>
          {canManage && (
            <button
              onClick={() => { setTitleVal(ticket.title); setEditTitle(true); }}
              className="opacity-0 group-hover:opacity-100 p-1 rounded text-[#6B778C] hover:bg-[#F4F5F7] transition-all mt-0.5 shrink-0"
              title="Edit title"
            >
              <Edit2 size={13} />
            </button>
          )}
        </div>
      )}

      {/* Labels */}
      {ticket.labels.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {ticket.labels.map(l => (
            <LabelPill key={l.id} name={l.name} color={l.color} size="sm" />
          ))}
        </div>
      )}

      {/* Description */}
      <div>
        <p className="text-[12px] font-semibold text-[#172B4D] mb-2">Description</p>
        {editDesc ? (
          <div className="flex flex-col gap-2">
            <textarea
              value={descVal}
              onChange={e => setDescVal(e.target.value)}
              rows={6}
              autoFocus
              className="rounded border border-[#DFE1E6] px-3 py-2 text-[13px] text-[#172B4D] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] resize-none leading-relaxed"
            />
            <div className="flex gap-2">
              <button
                onClick={saveDesc}
                disabled={isPending}
                className="px-3 py-1.5 rounded bg-[#5B6AF0] text-[12px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
              >
                {isPending ? 'Saving…' : 'Save'}
              </button>
              <button
                onClick={() => { setEditDesc(false); setDescVal(ticket.description ?? ''); }}
                className="px-3 py-1.5 rounded text-[12px] text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div
            onClick={canManage ? () => { setDescVal(ticket.description ?? ''); setEditDesc(true); } : undefined}
            onMouseEnter={canManage ? e => (e.currentTarget.style.borderColor = '#DFE1E6') : undefined}
            onMouseLeave={canManage ? e => (e.currentTarget.style.borderColor = 'transparent') : undefined}
            style={{ borderColor: 'transparent' }}
            className={`min-h-[60px] px-3 py-2.5 rounded border text-[13px] leading-relaxed transition-colors ${canManage ? 'cursor-text' : ''}`}
          >
            <span style={{ color: ticket.description ? '#172B4D' : '#6B778C' }}>
              {ticket.description || (canManage ? 'Add a description…' : 'No description.')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
