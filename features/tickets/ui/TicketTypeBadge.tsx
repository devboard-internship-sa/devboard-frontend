import type { TicketType } from '../types';

const CONFIG: Record<TicketType, { label: string; bg: string; fg: string; symbol: string }> = {
  epic:    { label: 'Epic',     bg: '#EAE6FF', fg: '#5243AA', symbol: '⚡' },
  story:   { label: 'Story',   bg: '#E3FCEF', fg: '#006644', symbol: '📖' },
  task:    { label: 'Task',    bg: '#DEEBFF', fg: '#0052CC', symbol: '✓'  },
  bug:     { label: 'Bug',     bg: '#FFEBE6', fg: '#BF2600', symbol: '🐛' },
  subtask: { label: 'Sub-task',bg: '#F4F5F7', fg: '#42526E', symbol: '↳'  },
};

export function TicketTypeBadge({ type, showLabel = false }: { type: TicketType; showLabel?: boolean }) {
  const { label, bg, fg, symbol } = CONFIG[type] ?? CONFIG.task;
  return (
    <span
      style={{ background: bg, color: fg }}
      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold shrink-0"
      title={label}
    >
      <span>{symbol}</span>
      {showLabel && <span>{label}</span>}
    </span>
  );
}

export function TicketTypeIcon({ type, size = 14 }: { type: TicketType; size?: number }) {
  const { bg, fg, symbol } = CONFIG[type] ?? CONFIG.task;
  return (
    <span
      style={{ background: bg, color: fg, width: size, height: size, fontSize: size * 0.65 }}
      className="inline-flex items-center justify-center rounded shrink-0"
      title={type}
    >
      {symbol}
    </span>
  );
}
