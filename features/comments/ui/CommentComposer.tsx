'use client';

import { useRef, useState } from 'react';
import { useCreateComment } from '../hooks';
import { MentionMenu } from './MentionMenu';
import { useProjectMembers } from '@/features/projects/hooks';
import type { UserInfo } from '@/features/auth/types';
import type { UserMinimal } from '@/features/teams/types';

function Avatar({ user }: { user: UserInfo }) {
  return (
    <div className="w-7 h-7 rounded-full bg-[#5B6AF0] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
      {user.first_name[0]}{user.last_name[0]}
    </div>
  );
}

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
  const [value, setValue]           = useState('');
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const textareaRef                 = useRef<HTMLTextAreaElement>(null);
  const { mutate: create, isPending } = useCreateComment(ticketId);
  const { data: membersData }       = useProjectMembers(projectId);
  const members: UserMinimal[]      = membersData?.items.map(m => m.user) ?? [];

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

  function handleSelect(user: UserMinimal) {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const cursor = textarea.selectionStart ?? value.length;
    const before = value.slice(0, cursor);
    const after  = value.slice(cursor);
    // Replace the @query with @username
    const replaced = before.replace(/@(\w*)$/, `@${user.username} `);
    setValue(replaced + after);
    setMentionQuery(null);
    // Restore focus
    setTimeout(() => {
      textarea.focus();
      const pos = replaced.length;
      textarea.setSelectionRange(pos, pos);
    }, 0);
  }

  function submit() {
    const content = value.trim();
    if (!content) return;
    create(content, { onSuccess: () => setValue('') });
  }

  return (
    <div className="flex gap-3">
      <Avatar user={currentUser} />
      <div className="flex-1 flex flex-col gap-2 relative">
        {mentionQuery !== null && (
          <MentionMenu
            members={members}
            query={mentionQuery}
            onSelect={handleSelect}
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
              if (filtered.length > 0) handleSelect(filtered[0]);
              return;
            }
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit();
          }}
          className="w-full rounded border border-[#DFE1E6] px-3 py-2 text-[13px] text-[#172B4D] placeholder:text-[#A5ADBA] outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0] resize-none transition-colors"
        />
        <div className="flex items-center gap-2">
          <button
            onClick={submit}
            disabled={isPending || !value.trim()}
            className="px-3 py-1.5 rounded bg-[#5B6AF0] text-[12px] font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
          >
            {isPending ? 'Posting…' : 'Add comment'}
          </button>
          <span className="text-[11px] text-[#A5ADBA]">
            {typeof navigator !== 'undefined' && /Mac/.test(navigator.platform) ? '⌘↵' : 'Ctrl+↵'} to submit
          </span>
        </div>
      </div>
    </div>
  );
}
