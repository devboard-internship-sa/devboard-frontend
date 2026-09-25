'use client';

import { useComments } from '../hooks';
import { useCurrentUser } from '@/features/auth/hooks';
import { CommentItem } from './CommentItem';
import { CommentComposer } from './CommentComposer';

export function CommentThread({ ticketId, projectId }: { ticketId: string; projectId: string }) {
  const { data, isLoading } = useComments(ticketId);
  const currentUser = useCurrentUser();

  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-[13px] font-semibold text-[#172B4D] uppercase tracking-wide">
        Activity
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
            />
          ))}
          {data?.items.length === 0 && (
            <p className="text-[13px] text-[#A5ADBA]">No comments yet.</p>
          )}
        </div>
      )}

      {currentUser && (
        <CommentComposer ticketId={ticketId} projectId={projectId} currentUser={currentUser} />
      )}
    </div>
  );
}
