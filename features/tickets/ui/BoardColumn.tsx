'use client';

import { Plus } from 'lucide-react';
import { BoardCard } from './BoardCard';
import type { TicketMinimal, TicketStatus } from '../types';

const COLUMN_STYLES: Record<TicketStatus, { bar: string }> = {
  to_do:       { bar: '#DFE1E6' },
  in_progress: { bar: '#5B6AF0' },
  done:        { bar: '#36B37E' },
};

export function BoardColumn({
  status,
  label,
  tickets,
  projectKey,
  onCardClick,
  onAddClick,
}: {
  status: TicketStatus;
  label: string;
  tickets: TicketMinimal[];
  projectKey: string;
  onCardClick: (id: string) => void;
  onAddClick: () => void;
}) {
  const { bar } = COLUMN_STYLES[status];

  return (
    <div style={{ width: 268, minWidth: 268, flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
      {/* Column header */}
      <div className="flex items-center gap-2 mb-3">
        <span style={{ background: bar }} className="w-2.5 h-2.5 rounded-full shrink-0" />
        <span className="text-[13px] font-semibold text-[#172B4D]">{label}</span>
        <span className="bg-[#DFE1E6] text-[#6B778C] rounded-full text-[11px] font-semibold px-2 py-0.5">
          {tickets.length}
        </span>
      </div>

      {/* Cards */}
      <div className="flex flex-col gap-2 flex-1">
        {tickets.map(t => (
          <BoardCard
            key={t.id}
            ticket={t}
            projectKey={projectKey}
            onClick={() => onCardClick(t.id)}
          />
        ))}
      </div>

      {/* Add button */}
      <button
        onClick={onAddClick}
        style={{ borderColor: '#DFE1E6' }}
        className="mt-3 w-full py-2 rounded border border-dashed bg-transparent text-[#6B778C] text-[12px] flex items-center justify-center gap-1 hover:bg-[#F4F5F7] transition-colors"
      >
        <Plus size={12} /> Add issue
      </button>
    </div>
  );
}
