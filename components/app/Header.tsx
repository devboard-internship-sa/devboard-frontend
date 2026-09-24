'use client';

import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import type { UserInfo } from '@/features/auth/types';

interface Props {
  user: UserInfo | null;
}

export function Header({ user }: Props) {
  const router = useRouter();

  const initials = user
    ? `${user.first_name?.[0] ?? ''}${user.last_name?.[0] ?? ''}`.toUpperCase() || '?'
    : '?';

  const displayName = user
    ? `${user.first_name} ${user.last_name}`.trim() || user.email
    : '';

  return (
    <header className="h-12 shrink-0 flex items-center justify-end gap-1 px-4 bg-white border-b border-[#DFE1E6]">
      <button
        onClick={() => router.push('/app/notifications')}
        className="p-2 rounded text-[#6B778C] hover:bg-[#F4F5F7] hover:text-[#172B4D] transition-colors"
        title="Notifications"
      >
        <Bell size={16} />
      </button>

      <button
        onClick={() => router.push('/app/profile')}
        className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-[#F4F5F7] transition-colors"
        title="Profile"
      >
        <div className="w-7 h-7 rounded-full bg-[#5B6AF0] flex items-center justify-center text-[10px] font-bold text-white shrink-0">
          {initials}
        </div>
        <span className="text-[13px] text-[#172B4D] font-medium truncate max-w-[120px]">{displayName}</span>
      </button>
    </header>
  );
}
