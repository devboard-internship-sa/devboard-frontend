'use client';

import { useRef, useState } from 'react';
import { Paperclip, X } from 'lucide-react';
import { useCreateComment } from '../hooks';
import { useAttachments, useUploadAttachment } from '@/features/attachments/hooks';
import { MentionMenu } from './MentionMenu';
import { useProjectMembers } from '@/features/projects/hooks';
import { UserAvatar } from '@/features/shared/ui/UserAvatar';
import type { UserInfo } from '@/features/auth/types';
import type { UserMinimal } from '@/features/teams/types';

const MAX_BYTES = 5 * 1024 * 1024;

function getMentionQuery(value: string, cursor: number): string | null {
  const before = value.slice(0, cursor);
  const match = before.match(/@(\w*)$/);
  return match ? match[1] : null;
}

export function CommentComposer({
  ticketId,
  projectId,
  currentUser,
}: {
  ticketId: string;
  projectId: string;
  currentUser: UserInfo;
}) {
  const [value, setValue]               = useState('');
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const [queuedFiles, setQueuedFiles]   = useState<File[]>([]);
  const textareaRef                     = useRef<HTMLTextAreaElement>(null);
  const fileInputRef                    = useRef<HTMLInputElement>(null);

  const { mutate: create, isPending }               = useCreateComment(ticketId);
  const { mutate: uploadFile, isPending: uploading } = useUploadAttachment('comment', '');
  const { data: membersData }                        = useProjectMembers(projectId);
  const members: UserMinimal[]                       = membersData?.items.map(m => m.user) ?? [];

  const { data: userPics } = useAttachments('user', currentUser.id);
  const avatarUser = {
    first_name:      currentUser.first_name,
    last_name:       currentUser.last_name,
    email:           currentUser.email,
    profile_picture: userPics?.items[0]?.id ?? null,
  };

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    const val = e.target.value;
    setValue(val);
    const cursor = e.target.selectionStart ?? val.length;
    setMentionQuery(getMentionQuery(val, cursor));
  }

  function handleKeyUp(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    const cursor = e.currentTarget.selectionStart ?? value.length;
    setMentionQuery(getMentionQuery(value, cursor));
  }

  function handleMentionSelect(user: UserMinimal) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const cursor = textarea.selectionStart ?? value.length;
    const before = value.slice(0, cursor);
    const after  = value.slice(cursor);
    const replaced = before.replace(/@(\w*)$/, `@${user.username} `);
    setValue(replaced + after);
    setMentionQuery(null);
    setTimeout(() => {
      textarea.focus();
      const pos = replaced.length;
      textarea.setSelectionRange(pos, pos);
    }, 0);
  }

  function addFile(file: File) {
    if (file.size > MAX_BYTES) { alert('Max file size is 5 MB.'); return; }
    setQueuedFiles(prev => [...prev, file]);
  }

  function removeQueued(idx: number) {
    setQueuedFiles(prev => prev.filter((_, i) => i !== idx));
  }

  function submit() {
    const content = value.trim();
    if (!content) return;
    const filesToUpload = [...queuedFiles];
    create(content, {
      onSuccess: (comment) => {
        setValue('');
        setQueuedFiles([]);
        // Upload queued files against the newly-created comment id
        filesToUpload.forEach(f => {
          // Re-use fetcher directly so we can pass the real commentId
          import('@/features/attachments/fetchers').then(({ uploadAttachment }) => {
            uploadAttachment(f, 'comment', comment.id).catch(() => {});
          });
        });
      },
    });
  }

  return (
    <div className="flex gap-3">
      <UserAvatar user={avatarUser} size="sm" />
      <div className="flex-1 flex flex-col gap-2 relative">
        {mentionQuery !== null && (
          <MentionMenu
            members={members}
            query={mentionQuery}
            onSelect={handleMentionSelect}
            onClose={() => setMentionQuery(null)}
          />
        )}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={handleChange}
          onKeyUp={handleKeyUp}
          onClick={handleKeyUp as unknown as React.MouseEventHandler<HTMLTextAreaElement>}
          placeholder="Add a comment… (type @ to mention someone)"
          rows={3}
          onKeyDown={e => {
            if (mentionQuery !== null && e.key === 'Tab') {
              e.preventDefault();
              const filtered = members.filter(u => {
                const q = mentionQuery.toLowerCase();
                return (
                  u.first_name.toLowerCase().includes(q) ||
                  u.last_name.toLowerCase().includes(q) ||
                  u.username.toLowerCase().includes(q)
                );
              });
              if (filtered.length > 0) handleMentionSelect(filtered[0]);
              return;
            }
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit();
          }}
          className="w-full rounded border border-[#DFE1E6] px-3 py-2 text-[13px] text-[#172B4D] placeholder:text-[#A5ADBA] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] resize-none transition-colors"
        />

        {/* Queued files */}
        {queuedFiles.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {queuedFiles.map((f, i) => (
              <span
                key={i}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F4F5F7] text-[11px] text-[#172B4D] max-w-[180px]"
              >
                <span className="truncate">{f.name}</span>
                <button
                  onClick={() => removeQueued(i)}
                  className="text-[#6B778C] hover:text-[#BF2600] shrink-0"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            onClick={submit}
            disabled={isPending || !value.trim()}
            className="px-3 py-1.5 rounded bg-[#5B6AF0] text-[12px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            {isPending ? 'Posting…' : 'Add comment'}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-1.5 rounded text-[#6B778C] hover:bg-[#F4F5F7] hover:text-[#172B4D] transition-colors"
            title="Attach file"
          >
            <Paperclip size={14} />
          </button>
          <span className="text-[11px] text-[#A5ADBA]">
            {typeof navigator !== 'undefined' && /Mac/.test(navigator.platform) ? '⌘↵' : 'Ctrl+↵'} to submit
          </span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) addFile(f); e.target.value = ''; }}
        />
      </div>
    </div>
  );
}
