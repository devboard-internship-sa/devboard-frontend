'use client';

import { useEffect, useState } from 'react';
import { useUpdateUser } from '@/features/users/hooks';
import type { UserDetail } from '@/features/users/types';

export function IntegrationsTab({ userId, user }: { userId: string; user: UserDetail }) {
  const [slack, setSlack]     = useState(user.slack_id ?? '');
  const [discord, setDiscord] = useState(user.discord_id ?? '');
  const { mutate: update, isPending } = useUpdateUser(userId);

  useEffect(() => {
    setSlack(user.slack_id ?? '');
    setDiscord(user.discord_id ?? '');
  }, [user]);

  const isDirty =
    slack   !== (user.slack_id ?? '')   ||
    discord !== (user.discord_id ?? '');

  const reset = () => {
    setSlack(user.slack_id ?? '');
    setDiscord(user.discord_id ?? '');
  };

  return (
    <div className="flex flex-col gap-4 max-w-lg">
      <div className="bg-white rounded-lg border border-[#DFE1E6] p-6">
        <h3 className="text-[15px] font-semibold text-[#172B4D] mb-5">Connected services</h3>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Slack Member ID</label>
            <input
              value={slack}
              onChange={(e) => setSlack(e.target.value)}
              placeholder="U012AB3CD"
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
            />
            <p className="text-[12px] text-[#6B778C]">Found in Slack under Profile → More → Copy member ID.</p>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[13px] font-medium text-[#172B4D]">Discord User ID</label>
            <input
              value={discord}
              onChange={(e) => setDiscord(e.target.value)}
              placeholder="123456789012345678"
              className="rounded border border-[#DFE1E6] px-3 py-2 text-sm outline-none focus:border-[#5B6AF0] focus:ring-1 focus:ring-[#5B6AF0]"
            />
            <p className="text-[12px] text-[#6B778C]">Enable Developer Mode, right-click your name → Copy ID.</p>
          </div>

          <div className="flex justify-end gap-2">
            {isDirty && (
              <button
                type="button"
                onClick={reset}
                disabled={isPending}
                className="px-4 py-2 rounded text-sm text-[#6B778C] hover:bg-[#F4F5F7] disabled:opacity-60 transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              onClick={() => update({ slack_id: slack.trim(), discord_id: discord.trim() })}
              disabled={isPending || !isDirty}
              className="px-4 py-2 rounded bg-[#5B6AF0] text-sm font-medium text-white hover:bg-[#4A59DF] disabled:opacity-60 transition-colors"
            >
              {isPending ? 'Saving…' : 'Save integrations'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
