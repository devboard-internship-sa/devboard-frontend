'use client';

import { useState } from 'react';
import { useCreateComment } from '../hooks';
import type { UserInfo } from '@/features/auth/types';

function Avatar({ user }: { user: UserInfo }) {
  return (
    <div className="w-7 h-7 rounded-full bg-[#5B6AF0] flex items-center justify-center text-white text-[10px] font-bold shrink-0">
      {user.first_name[0]}{user.last_name[0]}
    </div>
  );
}

export function CommentComposer({
  ticketId,
  currentUser,
}: {
  ticketId: string;
  currentUser: UserInfo;
}) {
  const [value, setValue] = useState('');
  const { mutate: create, isPending } = useCreateComment(ticketId);

  function submit() {
    const content = value.trim();
    if (!content) return;
    create(content, { onSuccess: () => setValue('') });
  }

  return (
    <div className="flex gap-3">
      <Avatar user={currentUser} />
      <div className="flex-1 flex flex-col gap-2">
        <textarea
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Add a comment…"
          rows={3}
          onKeyDown={e => {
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
