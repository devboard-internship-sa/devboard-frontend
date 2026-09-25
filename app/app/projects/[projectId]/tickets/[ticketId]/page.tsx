'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';

import { useTicket, useDeleteTicket, useTicketChildren } from '@/features/tickets/hooks';
import { TicketDetailMain } from '@/features/tickets/ui/TicketDetailMain';
import { TicketDetailSidebar } from '@/features/tickets/ui/TicketDetailSidebar';
import { TicketDetailChildren } from '@/features/tickets/ui/TicketDetailChildren';
import { DeleteTicketModal } from '@/features/tickets/ui/DeleteTicketModal';
import { CommentThread } from '@/features/comments/ui/CommentThread';
import { TicketHistory } from '@/features/activity/ui/TicketHistory';
import { useProjectPermissions } from '@/features/permissions/hooks';

export default function TicketDetailPage() {
  const { projectId, ticketId } = useParams<{ projectId: string; ticketId: string }>();
  const router = useRouter();

  const { data: ticket, isLoading }  = useTicket(ticketId);
  const { data: childrenData }       = useTicketChildren(ticketId);
  const { mutate: deleteTicket }     = useDeleteTicket(projectId);
  const { canManageTickets }         = useProjectPermissions(projectId);

  const [deleteOpen, setDeleteOpen] = useState(false);

  const children = childrenData?.items ?? [];

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F4F5F7]">
        <Loader2 size={28} className="animate-spin text-[#5B6AF0]" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#F4F5F7] text-[#6B778C] text-sm">
        Ticket not found.
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#F4F5F7]">
      <div className="p-6 lg:p-8">
        {/* Back */}
        <button
          onClick={() => router.push(`/app/projects/${projectId}/tickets`)}
          className="flex items-center gap-1.5 text-[13px] text-[#6B778C] hover:text-[#172B4D] mb-5 transition-colors"
        >
          <ArrowLeft size={14} /> All tickets
        </button>

        {/* Two-column layout — inline style because Tailwind purges arbitrary grid values */}
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, alignItems: 'flex-start' }}
        >
          {/* Left panel */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <TicketDetailMain ticket={ticket} projectId={projectId} canManage={canManageTickets} />

            {ticket.type !== 'subtask' && children.length > 0 && (
              <TicketDetailChildren
                children={children}
                project={ticket.project}
                projectId={projectId}
              />
            )}

            <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
              <CommentThread ticketId={ticket.id} projectId={projectId} />
            </div>

            <TicketHistory ticketId={ticket.id} />
          </div>

          {/* Right sidebar */}
          <TicketDetailSidebar
            ticket={ticket}
            projectId={projectId}
            onDelete={() => setDeleteOpen(true)}
          />
        </div>
      </div>

      {deleteOpen && (
        <DeleteTicketModal
          projectId={projectId}
          ticket={ticket}
          onClose={() => setDeleteOpen(false)}
          onDeleted={() => router.push(`/app/projects/${projectId}/tickets`)}
        />
      )}
    </div>
  );
}
