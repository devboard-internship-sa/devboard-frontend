'use client';

import { Loader2 } from 'lucide-react';
import { useProjectActivity } from '../hooks';
import { ActivityItem } from './ActivityItem';
import { Pagination } from '@/components/ui/Pagination';

export function ProjectActivityFeed({ projectId }: { projectId: string }) {
  const { data, isLoading, skip, page, totalPages, goToPage } = useProjectActivity(projectId);

  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-[#172B4D]">Activity feed</h2>
        {total > 0 && (
          <span className="text-[12px] text-[#6B778C]">{total} event{total !== 1 ? 's' : ''}</span>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border border-[#DFE1E6] bg-white">
        {isLoading ? (
          <div className="flex justify-center py-10">
            <Loader2 size={20} className="animate-spin text-[#5B6AF0]" />
          </div>
        ) : items.length === 0 ? (
          <p className="py-12 text-center text-[13px] text-[#6B778C]">No activity yet.</p>
        ) : (
          items.map(item => (
            <ActivityItem
              key={item.id}
              variant="project"
              eventType={item.event_type}
              title={item.title}
              body={item.body}
              occurredAt={item.occurred_at}
              ticketKeys={item.ticket_keys}
            />
          ))
        )}
      </div>

      {total > 0 && (
        <div className="flex items-center justify-between text-[12px] text-[#6B778C]">
          <span>{skip + 1}–{Math.min(skip + 20, total)} of {total}</span>
          <Pagination page={page} totalPages={totalPages} goToPage={goToPage} />
        </div>
      )}
    </div>
  );
}
