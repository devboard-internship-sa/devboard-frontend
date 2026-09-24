'use client';

import { useCompleteSprint } from '../hooks';
import type { Sprint } from '../types';

export function CompleteSprintModal({
  projectId,
  sprint,
  openTicketCount,
  onClose,
}: {
  projectId: string;
  sprint: Sprint;
  openTicketCount: number;
  onClose: () => void;
}) {
  const { mutate: complete, isPending } = useCompleteSprint(projectId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 flex flex-col gap-4">
        <h2 className="text-[16px] font-semibold text-[#172B4D]">Complete sprint</h2>

        <div className="flex justify-between py-2 border-b border-[#F4F5F7] text-[14px]">
          <span className="text-[#6B778C]">Open tickets</span>
          <span className="font-medium text-[#172B4D]">{openTicketCount}</span>
        </div>

        {openTicketCount > 0 ? (
          <p className="text-[13px] text-[#6B778C]">
            {openTicketCount} unfinished ticket{openTicketCount !== 1 ? 's' : ''} will be moved to the backlog automatically.
          </p>
        ) : (
          <p className="text-[13px] text-[#6B778C]">
            All tickets are done. Completing this sprint will archive it.
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => complete(sprint.id, { onSuccess: onClose })}
            disabled={isPending}
            className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            {isPending ? 'Completing…' : 'Complete sprint'}
          </button>
        </div>
      </div>
    </div>
  );
}
