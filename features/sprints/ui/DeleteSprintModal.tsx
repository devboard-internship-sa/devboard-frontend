'use client';

import { useDeleteSprint } from '../hooks';
import type { Sprint } from '../types';

export function DeleteSprintModal({
  projectId,
  sprint,
  ticketCount,
  onClose,
}: {
  projectId: string;
  sprint: Sprint;
  ticketCount: number;
  onClose: () => void;
}) {
  const { mutate: del, isPending } = useDeleteSprint(projectId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 flex flex-col gap-4">
        <h2 className="text-[16px] font-semibold text-[#172B4D]">Delete sprint</h2>

        <p className="text-[14px] text-[#172B4D]">
          Delete <span className="font-semibold">{sprint.name}</span>?{' '}
          {ticketCount > 0 ? (
            <span className="text-[#6B778C]">
              {ticketCount} ticket{ticketCount !== 1 ? 's' : ''} will be moved to the backlog.
            </span>
          ) : (
            <span className="text-[#6B778C]">This sprint has no tickets.</span>
          )}
        </p>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => del(sprint.id, { onSuccess: onClose })}
            disabled={isPending}
            className="px-4 py-2 rounded bg-[#BF2600] text-sm font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
          >
            {isPending ? 'Deleting…' : 'Delete sprint'}
          </button>
        </div>
      </div>
    </div>
  );
}
