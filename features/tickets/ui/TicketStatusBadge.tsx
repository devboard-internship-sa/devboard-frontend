import type { TicketStatus } from '../types';

const CONFIG: Record<TicketStatus, { label: string; bg: string; fg: string }> = {
  to_do:       { label: 'To Do',       bg: '#F4F5F7', fg: '#42526E' },
  in_progress: { label: 'In Progress', bg: '#DEEBFF', fg: '#0052CC' },
  done:        { label: 'Done',        bg: '#E3FCEF', fg: '#006644' },
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const { label, bg, fg } = CONFIG[status] ?? CONFIG.to_do;
  return (
    <span
      style={{ background: bg, color: fg }}
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap"
    >
      {label}
    </span>
  );
}
