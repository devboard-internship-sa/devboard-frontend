'use client';

import { useState } from 'react';
import { useComments } from '../hooks';
import { useCurrentUser } from '@/features/auth/hooks';
import { useProjectPermissions } from '@/features/permissions/hooks';
import { CommentItem } from './CommentItem';
import { CommentComposer } from './CommentComposer';
import { Pagination } from '@/components/ui/Pagination';

const LIMIT = 10;

export function CommentThread({ ticketId, projectId }: { ticketId: string; projectId: string }) {
  const [offset, setOffset] = useState(0);
  const { data, isLoading } = useComments(ticketId, { limit: LIMIT, offset });
  const currentUser = useCurrentUser();
  const { canModerateComments } = useProjectPermissions(projectId);

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-[13px] font-semibold text-[#172B4D] uppercase tracking-wide">
        Activity {data && data.total > 0 && <span className="font-normal text-[#6B778C] normal-case">({data.total})</span>}
      </h3>

      {isLoading ? (
        <p className="text-[13px] text-[#6B778C]">Loading comments…</p>
      ) : (
        <div className="flex flex-col gap-4">
          {data?.items.map(comment => (
            <CommentItem
              key={comment.id}
              comment={comment}
              ticketId={ticketId}
              isOwn={currentUser?.id === comment.author.id}
              canModerate={canModerateComments}
            />
          ))}
          {data?.items.length === 0 && (
            <p className="text-[13px] text-[#A5ADBA]">No comments yet.</p>
          )}
          {data && data.total > LIMIT && (
            <div className="flex items-center justify-between pt-1">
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

      {currentUser && (
        <CommentComposer ticketId={ticketId} projectId={projectId} currentUser={currentUser} />
      )}
    </div>
  );
}
