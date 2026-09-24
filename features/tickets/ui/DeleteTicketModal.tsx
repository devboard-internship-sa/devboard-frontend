'use client';

import { Modal } from '@/components/ui/Modal';
import { useDeleteTicket } from '../hooks';
import type { Ticket } from '../types';

export function DeleteTicketModal({ projectId, ticket, onClose, onDeleted }: {
  projectId: string;
  ticket: Ticket;
  onClose: () => void;
  onDeleted?: () => void;
}) {
  const { mutate: del, isPending } = useDeleteTicket(projectId);

  return (
    <Modal title="Delete ticket" onClose={onClose}>
      <p className="text-sm text-[#6B778C] mb-1">
        Delete ticket{' '}
        <span className="font-semibold text-[#172B4D]">
          {ticket.project.key}-{ticket.number}
        </span>
        ?
      </p>
      <p className="text-sm text-[#6B778C] mb-5">
        This will permanently delete the ticket and all its sub-tasks.
      </p>
      <div className="flex justify-end gap-2">
        <button
          onClick={onClose}
          className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={() => del(ticket.id, { onSuccess: () => { onClose(); onDeleted?.(); } })}
          disabled={isPending}
          className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
        >
          {isPending ? 'Deleting…' : 'Delete ticket'}
        </button>
      </div>
    </Modal>
  );
}
