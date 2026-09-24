import type { TicketPriority } from '../types';

const CONFIG: Record<TicketPriority, { label: string; dot: string }> = {
  urgent: { label: 'Urgent', dot: '#BF2600' },
  high:   { label: 'High',   dot: '#FF5630' },
  medium: { label: 'Medium', dot: '#FF8B00' },
  low:    { label: 'Low',    dot: '#36B37E' },
};

export function TicketPriorityBadge({
  priority,
  dotOnly = false,
}: {
  priority: TicketPriority;
  dotOnly?: boolean;
}) {
  const { label, dot } = CONFIG[priority] ?? CONFIG.medium;
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-[#172B4D]" title={label}>
      <span style={{ background: dot }} className="w-2 h-2 rounded-full shrink-0" />
      {!dotOnly && label}
    </span>
  );
}
