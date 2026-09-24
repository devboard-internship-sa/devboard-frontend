import type { SprintStatus } from '../types';

const CONFIG: Record<SprintStatus, { bg: string; color: string; label: string }> = {
  planned:   { bg: '#DEEBFF', color: '#0052CC', label: 'Planned'   },
  active:    { bg: '#E3FCEF', color: '#006644', label: 'Active'    },
  completed: { bg: '#F4F5F7', color: '#6B778C', label: 'Completed' },
};

export function SprintStatusBadge({ status }: { status: SprintStatus }) {
  const { bg, color, label } = CONFIG[status] ?? CONFIG.planned;
  return (
    <span
      style={{ background: bg, color }}
      className="inline-flex items-center rounded px-2 py-0.5 text-[11px] font-semibold"
    >
      {label}
    </span>
  );
}
