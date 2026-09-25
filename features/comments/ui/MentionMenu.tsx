'use client';

import { useEffect, useRef } from 'react';
import type { UserMinimal } from '@/features/teams/types';

export function MentionMenu({
  members,
  query,
  onSelect,
  onClose,
}: {
  members: UserMinimal[];
  query: string;
  onSelect: (user: UserMinimal) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const filtered = members.filter(u => {
    const q = query.toLowerCase();
    return (
      u.first_name.toLowerCase().includes(q) ||
      u.last_name.toLowerCase().includes(q) ||
      u.username.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (filtered.length === 0) return null;

  return (
    <div
      ref={ref}
      className="absolute z-50 bottom-full mb-1 left-0 w-64 bg-white border border-[#DFE1E6] rounded-lg shadow-lg flex flex-col"
    >
      <div className="px-3 py-1.5 border-b border-[#F4F5F7] text-[10px] font-semibold text-[#6B778C] uppercase tracking-wide shrink-0">
        Members
      </div>
      <div className="overflow-y-auto max-h-48">
      {filtered.map(user => (
        <button
          key={user.id}
          type="button"
          onMouseDown={e => { e.preventDefault(); onSelect(user); }}
          className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-[#F4F5F7] transition-colors text-left"
        >
          <div className="w-6 h-6 rounded-full bg-[#5B6AF0] flex items-center justify-center text-white text-[9px] font-bold shrink-0">
            {user.first_name[0]}{user.last_name[0]}
          </div>
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[#172B4D] truncate">
              {user.first_name} {user.last_name}
            </p>
            <p className="text-[11px] text-[#6B778C] truncate">@{user.username}</p>
          </div>
        </button>
      ))}
      </div>
    </div>
  );
}
