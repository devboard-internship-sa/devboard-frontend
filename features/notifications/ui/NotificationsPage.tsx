'use client';

import { useState } from 'react';
import { Bell, Loader2 } from 'lucide-react';
import { useCurrentUser } from '@/features/auth/hooks';
import { useNotifications, useMarkRead, useMarkAllRead } from '../hooks';
import { NotificationItem } from './NotificationItem';
import { Pagination } from '@/components/ui/Pagination';

type Tab = 'all' | 'unread';

export function NotificationsPage() {
  const user   = useCurrentUser();
  const userId = user?.id ?? '';
  const [tab, setTab] = useState<Tab>('all');
  const [offset, setOffset] = useState(0);

  const LIMIT = 20;
  const isReadParam  = tab === 'unread' ? false : undefined;
  const { data, isLoading } = useNotifications(userId, { is_read: isReadParam, limit: LIMIT, offset });
  const { mutate: markRead }    = useMarkRead(userId);
  const { mutate: markAllRead, isPending: markingAll } = useMarkAllRead(userId);

  const notifications  = data?.items ?? [];
  const unreadCount    = (data?.items ?? []).filter(n => !n.is_read).length;
  const showMarkAll    = tab !== 'unread'
    ? unreadCount > 0
    : notifications.length > 0;

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {/* Page header */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#DFE1E6] bg-white px-6 py-4">
        <div>
          <h1 className="text-[18px] font-semibold text-[#172B4D]">Notifications</h1>
          {unreadCount > 0 && (
            <p className="mt-0.5 text-[12px] text-[#6B778C]">{unreadCount} unread</p>
          )}
        </div>
        {showMarkAll && (
          <button
            onClick={() => markAllRead()}
            disabled={markingAll}
            className="rounded border border-[#DFE1E6] px-3 py-1.5 text-[12px] font-medium text-[#172B4D] transition-colors hover:bg-[#F4F5F7] disabled:opacity-60"
          >
            {markingAll ? 'Marking…' : 'Mark all read'}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex shrink-0 gap-1 border-b border-[#DFE1E6] bg-white px-6">
        {(['all', 'unread'] as Tab[]).map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setOffset(0); }}
            className={[
              'px-3 py-2.5 text-[13px] font-medium border-b-2 -mb-px transition-colors capitalize',
              tab === t
                ? 'border-[#5B6AF0] text-[#5B6AF0]'
                : 'border-transparent text-[#6B778C] hover:text-[#172B4D]',
            ].join(' ')}
          >
            {t}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto bg-white">
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Loader2 size={20} className="animate-spin text-[#5B6AF0]" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-20 text-[#A5ADBA]">
            <Bell size={36} strokeWidth={1.5} />
            <p className="text-[13px]">
              {tab === 'unread' ? 'No unread notifications.' : "You're all caught up."}
            </p>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl">
            {notifications.map(n => (
              <NotificationItem
                key={n.id}
                notification={n}
                onMarkRead={(id) => markRead(id)}
              />
            ))}
            {data && data.total > LIMIT && (
              <div className="flex items-center justify-between border-t border-[#DFE1E6] px-4 py-3">
                <span className="text-[12px] text-[#6B778C]">
                  {offset + 1}–{Math.min(offset + LIMIT, data.total)} of {data.total}
                </span>
                <Pagination
                  page={Math.floor(offset / LIMIT) + 1}
                  totalPages={Math.ceil(data.total / LIMIT)}
                  goToPage={(p) => setOffset((p - 1) * LIMIT)}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
