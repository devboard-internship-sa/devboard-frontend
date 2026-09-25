'use client';

import { useRouter } from 'next/navigation';
import { KindIcon } from './KindIcon';
import { getNotificationUrl } from './notificationUrl';
import { timeAgo } from './timeAgo';
import type { Notification } from '../types';

interface Props {
  notification: Notification;
  onMarkRead: (id: string) => void;
  /** Compact = inside the bell popover; full = notifications page row */
  compact?: boolean;
}

export function NotificationItem({ notification: n, onMarkRead, compact = false }: Props) {
  const router  = useRouter();
  const url     = getNotificationUrl(n);
  const hasLink = !!url;

  function handleClick() {
    if (!n.is_read) onMarkRead(n.id);
    if (url) router.push(url);
  }

  return (
    <div
      onClick={handleClick}
      role={hasLink ? 'button' : undefined}
      tabIndex={hasLink ? 0 : undefined}
      onKeyDown={hasLink ? (e) => { if (e.key === 'Enter') handleClick(); } : undefined}
      className={[
        'flex gap-3 transition-colors',
        compact ? 'px-4 py-3' : 'px-6 py-4',
        'border-b border-[#F4F5F7] last:border-0',
        n.is_read ? 'bg-white' : 'bg-[#F8F9FF]',
        !n.is_read ? 'border-l-2 border-l-[#5B6AF0]' : 'border-l-2 border-l-transparent',
        hasLink ? 'cursor-pointer hover:bg-[#F4F5F7]' : '',
      ].join(' ')}
    >
      {/* icon */}
      <div className="mt-0.5 shrink-0">
        <KindIcon eventType={n.event_type} size={compact ? 13 : 15} />
      </div>

      {/* content */}
      <div className="min-w-0 flex-1">
        <p className={[
          'leading-snug text-[#172B4D] truncate',
          compact ? 'text-[12px]' : 'text-[13px]',
          n.is_read ? 'font-normal' : 'font-medium',
        ].join(' ')}>
          {n.title}
        </p>
        {n.body && !compact && (
          <p className="mt-0.5 text-[12px] text-[#6B778C] line-clamp-2 leading-relaxed">
            {n.body}
          </p>
        )}
        <span className="mt-1 block text-[11px] text-[#A5ADBA]">{timeAgo(n.created_at)}</span>
      </div>

      {/* unread dot / mark-read action */}
      {!n.is_read && (
        compact ? (
          <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#5B6AF0]" />
        ) : (
          <button
            onClick={(e) => { e.stopPropagation(); onMarkRead(n.id); }}
            className="shrink-0 self-center rounded px-2 py-0.5 text-[11px] text-[#5B6AF0] hover:bg-[#EEF0FD] transition-colors"
          >
            Mark read
          </button>
        )
      )}
    </div>
  );
}
