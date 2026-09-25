'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useUser } from '@/features/users/hooks';
import { useAttachments } from '@/features/attachments/hooks';
import { GeneralTab }      from '@/features/users/ui/GeneralTab';
import { SecurityTab }     from '@/features/users/ui/SecurityTab';
import { IntegrationsTab } from '@/features/users/ui/IntegrationsTab';
import { UserAvatar } from '@/features/shared/ui/UserAvatar';

const TABS = ['General', 'Security', 'Integrations'] as const;
type Tab = typeof TABS[number];

export function ProfileClient({ userId }: { userId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: user, isLoading } = useUser(userId);
  const { data: pics }            = useAttachments('user', userId);

  const rawTab = searchParams.get('tab') ?? '';
  const tab: Tab = TABS.find((t) => t.toLowerCase() === rawTab.toLowerCase()) ?? 'General';

  const handleTabChange = (t: Tab) => router.replace(`/app/profile?tab=${t.toLowerCase()}`);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-[#5B6AF0]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center text-[#6B778C]">
        Could not load profile.
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="flex items-center gap-3.5 mb-5">
        <UserAvatar
          user={{ ...user, profile_picture: pics?.items[0]?.id ?? user.profile_picture }}
          size="lg"
        />
        <div>
          <h1 className="text-[22px] font-semibold text-[#172B4D]">{user.first_name} {user.last_name}</h1>
          <p className="text-[13px] text-[#6B778C]">{user.email}</p>
        </div>
      </div>

      <div className="flex border-b border-[#DFE1E6] mb-6">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => handleTabChange(t)}
            className={`px-4 py-2.5 text-[14px] border-b-2 -mb-px transition-colors ${
              tab === t
                ? 'text-[#172B4D] border-[#5B6AF0] font-semibold'
                : 'text-[#6B778C] border-transparent hover:text-[#172B4D]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'General'      && <GeneralTab      userId={userId} user={user} />}
      {tab === 'Security'     && <SecurityTab     userId={userId} email={user.email} />}
      {tab === 'Integrations' && <IntegrationsTab userId={userId} user={user} />}
    </div>
  );
}
