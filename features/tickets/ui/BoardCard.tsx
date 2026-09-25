'use client';

import { LabelPill } from '@/features/labels/ui/LabelPill';
import { TicketTypeIcon } from './TicketTypeBadge';
import { TicketPriorityBadge } from './TicketPriorityBadge';
import { UserAvatar } from '@/features/shared/ui/UserAvatar';
import type { TicketMinimal } from '../types';

export function BoardCard({
  ticket,
  projectKey,
  isDragging,
  canDrag = true,
  onClick,
  onDragStart,
}: {
  ticket: TicketMinimal;
  projectKey: string;
  isDragging?: boolean;
  canDrag?: boolean;
  onClick: () => void;
  onDragStart: () => void;
}) {
  return (
    <div
      draggable={canDrag}
      onDragStart={canDrag ? e => { e.dataTransfer.effectAllowed = 'move'; onDragStart(); } : undefined}
      onClick={onClick}
      className={`bg-white rounded-lg border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow select-none ${canDrag ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
      style={{ opacity: isDragging ? 0.4 : 1 }}
    >
      {ticket.labels.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {ticket.labels.slice(0, 3).map(l => (
            <LabelPill key={l.id} name={l.name} color={l.color} size="sm" />
          ))}
        </div>
      )}

      <p className="text-[13px] font-medium text-[#172B4D] leading-snug mb-3">
        {ticket.title}
      </p>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <TicketTypeIcon type={ticket.type} size={13} />
          <span className="text-[10px] font-mono text-[#6B778C]">
            {projectKey}-{ticket.number}
          </span>
          <TicketPriorityBadge priority={ticket.priority} dotOnly />
        </div>
        <div className="flex items-center gap-1.5">
          {ticket.story_points !== null && (
            <span className="bg-[#F4F5F7] text-[#6B778C] rounded text-[10px] font-semibold px-1.5 py-0.5">
              {ticket.story_points}
            </span>
          )}
          {ticket.assignee && (
            <UserAvatar user={ticket.assignee} size="xs" />
          )}
        </div>
      </div>
    </div>
  );
}
