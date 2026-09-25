'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TicketTypeIcon } from './TicketTypeBadge';
import { TicketStatusBadge } from './TicketStatusBadge';
import { TicketPriorityBadge } from './TicketPriorityBadge';
import { UserAvatar } from '@/features/shared/ui/UserAvatar';
import type { Ticket } from '../types';

export function BacklogTicketRow({
  ticket,
  projectId,
}: {
  ticket: Ticket;
  projectId: string;
}) {
  const router = useRouter();
  const [hovered, setHovered] = useState(false);
  const ticketKey = `${ticket.project.key}-${ticket.number}`;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => router.push(`/app/projects/${projectId}/tickets/${ticket.id}`)}
      className="flex items-center gap-3 px-3.5 py-2.5 border-b border-[#F4F5F7] cursor-pointer relative transition-colors"
      style={{ background: hovered ? '#FAFBFC' : 'transparent' }}
    >
      <TicketTypeIcon type={ticket.type} size={13} />
      <TicketPriorityBadge priority={ticket.priority} dotOnly />
      <span className="text-[11px] font-mono text-[#5B6AF0] shrink-0">{ticketKey}</span>
      <span className="flex-1 text-[13px] text-[#172B4D] truncate">{ticket.title}</span>
      <TicketStatusBadge status={ticket.status} />
      {ticket.assignee
        ? <UserAvatar user={ticket.assignee} size="xs" />
        : <div className="w-5 h-5 shrink-0" />
      }
    </div>
  );
}
