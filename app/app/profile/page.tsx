import { cookies } from 'next/headers';
import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { ProfileClient } from './ProfileClient';
import type { UserInfo } from '@/features/auth/types';

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const raw = cookieStore.get('devboard_user')?.value;

  let userId = '';
  try {
    if (raw) {
      const user = JSON.parse(decodeURIComponent(raw)) as UserInfo;
      userId = user.id;
    }
  } catch {}

  return (
    <Suspense fallback={<div className="flex-1 flex items-center justify-center"><Loader2 size={32} className="animate-spin text-[#5B6AF0]" /></div>}>
      <ProfileClient userId={userId} />
    </Suspense>
  );
}
