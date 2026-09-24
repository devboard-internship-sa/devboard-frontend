'use client';

import { useStartSprint } from '../hooks';
import type { Sprint } from '../types';

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-[#F4F5F7] text-[14px]">
      <span className="text-[#6B778C]">{label}</span>
      <span className="font-medium text-[#172B4D]">{value}</span>
    </div>
  );
}

export function StartSprintModal({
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
  const { mutate: start, isPending } = useStartSprint(projectId);

  const dateRange = sprint.start_date && sprint.end_date
    ? `${sprint.start_date} → ${sprint.end_date}`
    : sprint.start_date ?? sprint.end_date ?? '—';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 flex flex-col gap-4">
        <h2 className="text-[16px] font-semibold text-[#172B4D]">Start sprint</h2>

        <div>
          <StatRow label="Sprint"   value={sprint.name} />
          <StatRow label="Dates"    value={dateRange} />
          <StatRow label="Tickets"  value={String(ticketCount)} />
        </div>

        <p className="text-[13px] text-[#6B778C]">
          Starting this sprint sets it as the active sprint for this project.
          Only one sprint can be active at a time.
        </p>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => start(sprint.id, { onSuccess: onClose })}
            disabled={isPending}
            className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            {isPending ? 'Starting…' : 'Start sprint'}
          </button>
        </div>
      </div>
    </div>
  );
}
