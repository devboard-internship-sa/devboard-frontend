import { cookies } from 'next/headers';
import { Sidebar } from '@/components/app/Sidebar';
import { Header }  from '@/components/app/Header';
import { FirstPhotoPrompt } from '@/features/attachments/ui/FirstPhotoPrompt';
import type { UserInfo } from '@/features/auth/types';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const raw = cookieStore.get('devboard_user')?.value;

  let user: UserInfo | null = null;
  try {
    if (raw) user = JSON.parse(decodeURIComponent(raw)) as UserInfo;
  } catch {}

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 overflow-hidden flex flex-col bg-[#F4F5F7]">
        <Header user={user} />
        <main className="flex-1 overflow-hidden flex flex-col">
          {children}
        </main>
      </div>
      <FirstPhotoPrompt />
    </div>
  );
}
