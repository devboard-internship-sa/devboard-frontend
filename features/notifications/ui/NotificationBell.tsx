'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Loader2 } from 'lucide-react';
import { useCurrentUser } from '@/features/auth/hooks';
import { useNotifications, useUnreadCount, useMarkRead, useMarkAllRead } from '../hooks';
import { NotificationItem } from './NotificationItem';

const PREVIEW_COUNT = 5;

export function NotificationBell() {
  const user    = useCurrentUser();
  const userId  = user?.id ?? '';
  const router  = useRouter();
  const [open, setOpen] = useState(false);
  const ref     = useRef<HTMLDivElement>(null);

  const { data: unreadData }        = useUnreadCount(userId);
  const { data: notifData, isLoading } = useNotifications(userId);
  const { mutate: markRead }        = useMarkRead(userId);
  const { mutate: markAllRead, isPending: markingAll } = useMarkAllRead(userId);

  const unreadCount   = unreadData?.unread_count ?? 0;
  const notifications = (notifData?.items ?? []).slice(0, PREVIEW_COUNT);

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  if (!userId) return null;

  return (
    <div ref={ref} className="relative">
      {/* Bell button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="relative p-2 rounded text-[#6B778C] hover:bg-[#F4F5F7] hover:text-[#172B4D] transition-colors"
        title="Notifications"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#BF2600] text-[9px] font-bold leading-none text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-lg border border-[#DFE1E6] bg-white shadow-lg">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#DFE1E6] px-4 py-2.5">
            <span className="text-[13px] font-semibold text-[#172B4D]">Notifications</span>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllRead()}
                disabled={markingAll}
                className="text-[11px] text-[#5B6AF0] hover:underline disabled:opacity-60"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Items */}
          {isLoading ? (
            <div className="flex justify-center py-6">
              <Loader2 size={18} className="animate-spin text-[#5B6AF0]" />
            </div>
          ) : notifications.length === 0 ? (
            <p className="py-8 text-center text-[12px] text-[#6B778C]">You're all caught up.</p>
          ) : (
            notifications.map(n => (
              <NotificationItem
                key={n.id}
                notification={n}
                onMarkRead={(id) => markRead(id)}
                compact
              />
            ))
          )}

          {/* Footer */}
          <div className="border-t border-[#DFE1E6] px-4 py-2.5 text-center">
            <button
              onClick={() => { setOpen(false); router.push('/app/notifications'); }}
              className="text-[12px] text-[#5B6AF0] hover:underline"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
