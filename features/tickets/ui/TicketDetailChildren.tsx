'use client';

import { useRouter } from 'next/navigation';
import { TicketTypeBadge } from './TicketTypeBadge';
import { TicketStatusBadge } from './TicketStatusBadge';
import type { TicketMinimal, TicketProjectShort } from '@/features/tickets/types';

export function TicketDetailChildren({
  children,
  project,
  projectId,
}: {
  children: TicketMinimal[];
  project: TicketProjectShort;
  projectId: string;
}) {
  const router = useRouter();

  if (children.length === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-[#DFE1E6] p-5">
      <p className="text-[14px] font-semibold text-[#172B4D] mb-3">
        Child tickets ({children.length})
      </p>
      <div className="flex flex-col divide-y divide-[#F4F5F7]">
        {children.map(child => (
          <div
            key={child.id}
            onClick={() =>
              router.push(`/app/projects/${projectId}/tickets/${child.id}`)
            }
            className="flex items-center gap-3 py-2.5 cursor-pointer hover:bg-[#FAFBFC] -mx-1 px-1 rounded transition-colors"
          >
            <TicketTypeBadge type={child.type} />
            <span className="text-[11px] font-mono text-[#5B6AF0] shrink-0">
              {project.key}-{child.number}
            </span>
            <span className="flex-1 text-[13px] text-[#172B4D] truncate">
              {child.title}
            </span>
            <TicketStatusBadge status={child.status} />
          </div>
        ))}
      </div>
    </div>
  );
}
