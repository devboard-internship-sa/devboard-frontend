'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { BoardCard } from './BoardCard';
import type { TicketMinimal, TicketStatus } from '../types';

const COLUMN_STYLES: Record<TicketStatus, { bar: string; dropBg: string; dropBorder: string }> = {
  to_do:       { bar: '#DFE1E6', dropBg: '#F4F5F7', dropBorder: '#C1C7D0' },
  in_progress: { bar: '#5B6AF0', dropBg: '#EEF0FD', dropBorder: '#5B6AF0' },
  done:        { bar: '#36B37E', dropBg: '#E3FCEF', dropBorder: '#36B37E' },
};

export function BoardColumn({
  status,
  label,
  tickets,
  projectKey,
  draggingId,
  canManage = true,
  onCardClick,
  onCardDragStart,
  onDrop,
  onAddClick,
}: {
  status: TicketStatus;
  label: string;
  tickets: TicketMinimal[];
  projectKey: string;
  draggingId: string | null;
  canManage?: boolean;
  onCardClick: (id: string) => void;
  onCardDragStart: (id: string) => void;
  onDrop: (targetStatus: TicketStatus) => void;
  onAddClick: () => void;
}) {
  const [isDragOver, setIsDragOver] = useState(false);
  const { bar, dropBg, dropBorder } = COLUMN_STYLES[status];

  return (
    <div
      style={{ width: 268, minWidth: 268, flexShrink: 0, display: 'flex', flexDirection: 'column' }}
      onDragOver={canManage ? e => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setIsDragOver(true); } : undefined}
      onDragLeave={canManage ? e => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false);
      } : undefined}
      onDrop={canManage ? e => { e.preventDefault(); setIsDragOver(false); onDrop(status); } : undefined}
    >
      {/* Column header */}
      <div className="flex items-center gap-2 mb-3">
        <span style={{ background: bar }} className="w-2.5 h-2.5 rounded-full shrink-0" />
        <span className="text-[13px] font-semibold text-[#172B4D]">{label}</span>
        <span className="bg-[#DFE1E6] text-[#6B778C] rounded-full text-[11px] font-semibold px-2 py-0.5">
          {tickets.length}
        </span>
      </div>

      {/* Cards drop zone */}
      <div
        className="flex flex-col gap-2 flex-1 rounded-lg transition-colors min-h-[80px] p-1 -m-1"
        style={isDragOver && draggingId
          ? { background: dropBg, outline: `2px dashed ${dropBorder}`, outlineOffset: 2 }
          : {}}
      >
        {tickets.map(t => (
          <BoardCard
            key={t.id}
            ticket={t}
            projectKey={projectKey}
            isDragging={draggingId === t.id}
            canDrag={canManage}
            onClick={() => onCardClick(t.id)}
            onDragStart={() => onCardDragStart(t.id)}
          />
        ))}
        {isDragOver && draggingId && tickets.every(t => t.id !== draggingId) && (
          <div className="rounded-lg border-2 border-dashed border-current h-16 opacity-30" style={{ borderColor: dropBorder }} />
        )}
      </div>

      {/* Add button */}
      {canManage && (
        <button
          onClick={onAddClick}
          style={{ borderColor: '#DFE1E6' }}
          className="mt-3 w-full py-2 rounded border border-dashed bg-transparent text-[#6B778C] text-[12px] flex items-center justify-center gap-1 hover:bg-[#F4F5F7] transition-colors"
        >
          <Plus size={12} /> Add issue
        </button>
      )}
    </div>
  );
}
