'use client';

import { useState } from 'react';
import { Edit2, Trash2, Check, X } from 'lucide-react';
import { useUpdateComment, useDeleteComment } from '../hooks';
import type { Comment } from '../types';
import { AttachmentsPanel } from '@/features/attachments/ui/AttachmentsPanel';

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d ago`;
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function Avatar({ user }: { user: { first_name: string; last_name: string } }) {
  return (
    <div className="w-7 h-7 rounded-full bg-[#5B6AF0] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
      {user.first_name[0]}{user.last_name[0]}
    </div>
  );
}

export function CommentItem({
  comment,
  ticketId,
  isOwn,
}: {
  comment: Comment;
  ticketId: string;
  isOwn: boolean;
}) {
  const [hovered, setHovered]     = useState(false);
  const [editing, setEditing]     = useState(false);
  const [editVal, setEditVal]     = useState(comment.content);
  const [confirmDel, setConfirmDel] = useState(false);

  const { mutate: update, isPending: saving }   = useUpdateComment(ticketId);
  const { mutate: del,    isPending: deleting } = useDeleteComment(ticketId);

  function saveEdit() {
    if (!editVal.trim()) return;
    update({ commentId: comment.id, content: editVal.trim() }, {
      onSuccess: () => setEditing(false),
    });
  }

  function cancelEdit() {
    setEditing(false);
    setEditVal(comment.content);
  }

  const edited = comment.updated_at !== comment.created_at;

  return (
    <div
      className="flex gap-3"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setConfirmDel(false); }}
    >
      <Avatar user={comment.author} />

      <div className="flex-1 min-w-0">
        {/* Author + time */}
        <div className="flex items-baseline gap-2 mb-1">
          <span className="text-[13px] font-semibold text-[#172B4D]">
            {comment.author.first_name} {comment.author.last_name}
          </span>
          <span className="text-[11px] text-[#6B778C]">{relativeTime(comment.created_at)}</span>
          {edited && <span className="text-[10px] text-[#6B778C] italic">edited</span>}
        </div>

        {/* Content / edit mode / attachments */}
        {editing ? (
          <div className="flex flex-col gap-2">
            <textarea
              value={editVal}
              onChange={e => setEditVal(e.target.value)}
              rows={3}
              autoFocus
              className="w-full rounded border border-[#DFE1E6] px-3 py-2 text-[13px] text-[#172B4D] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] resize-none"
            />
            <div className="flex gap-2">
              <button
                onClick={saveEdit}
                disabled={saving || !editVal.trim()}
                className="flex items-center gap-1 px-3 py-1.5 rounded bg-[#5B6AF0] text-[12px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
              >
                <Check size={12} /> {saving ? 'Saving…' : 'Save'}
              </button>
              <button
                onClick={cancelEdit}
                className="flex items-center gap-1 px-3 py-1.5 rounded text-[12px] text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
              >
                <X size={12} /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] text-[#172B4D] leading-relaxed whitespace-pre-wrap break-words">
              {comment.content}
            </p>

            {/* Own-comment actions */}
            {isOwn && hovered && !confirmDel && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => { setEditing(true); setEditVal(comment.content); }}
                  className="p-1 rounded text-[#6B778C] hover:bg-[#F4F5F7] hover:text-[#172B4D] transition-colors"
                  title="Edit"
                >
                  <Edit2 size={13} />
                </button>
                <button
                  onClick={() => setConfirmDel(true)}
                  className="p-1 rounded text-[#6B778C] hover:bg-[#FFEBE6] hover:text-[#BF2600] transition-colors"
                  title="Delete"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}

            {isOwn && confirmDel && (
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[12px] text-[#6B778C]">Delete?</span>
                <button
                  onClick={() => del(comment.id)}
                  disabled={deleting}
                  className="px-2 py-0.5 rounded bg-[#BF2600] text-[11px] font-medium text-white hover:bg-[#a52200] disabled:opacity-60 transition-colors"
                >
                  {deleting ? '…' : 'Yes'}
                </button>
                <button
                  onClick={() => setConfirmDel(false)}
                  className="px-2 py-0.5 rounded border border-[#DFE1E6] text-[11px] text-[#6B778C] hover:bg-[#F4F5F7] transition-colors"
                >
                  No
                </button>
              </div>
            )}
          </div>
        )}

        {/* Comment attachments */}
        {comment.file_ids.length > 0 && (
          <div className="mt-2">
            <AttachmentsPanel
              entityType="comment"
              entityId={comment.id}
              compact
            />
          </div>
        )}
      </div>
    </div>
  );
}
