'use client';

import { Loader2 } from 'lucide-react';
import { useTicketActivity } from '../hooks';
import { ActivityItem } from './ActivityItem';
import { Pagination } from '@/components/ui/Pagination';

export function TicketHistory({ ticketId }: { ticketId: string }) {
  const { data, isLoading, skip, page, totalPages, goToPage } = useTicketActivity(ticketId);

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
      <div className="flex items-center justify-between mb-3">
        <p className="text-[13px] font-semibold text-[#172B4D] uppercase tracking-wide">
          History
        </p>
        {total > 0 && (
          <span className="text-[11px] text-[#6B778C]">{total} event{total !== 1 ? 's' : ''}</span>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-6">
          <Loader2 size={16} className="animate-spin text-[#5B6AF0]" />
        </div>
      ) : items.length === 0 ? (
        <p className="py-4 text-center text-[12px] text-[#6B778C]">No history yet.</p>
      ) : (
        <div className="rounded-lg border border-[#DFE1E6] overflow-hidden">
          {items.map(item => (
            <ActivityItem
              key={item.id}
              variant="ticket"
              eventType={item.event_type}
              title={item.title}
              body={item.body}
              occurredAt={item.occurred_at}
              externalUrl={item.external_url}
            />
          ))}
        </div>
      )}

      {total > 20 && (
        <div className="mt-3 flex items-center justify-between text-[11px] text-[#6B778C]">
          <span>{skip + 1}–{Math.min(skip + 20, total)} of {total}</span>
          <Pagination page={page} totalPages={totalPages} goToPage={goToPage} />
        </div>
      )}
    </div>
  );
}
