'use client';

import { useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Bot } from 'lucide-react';
import { SummaryReport }  from '@/features/reports/ui/SummaryReport';
import { BurndownReport } from '@/features/reports/ui/BurndownReport';
import { VelocityReport } from '@/features/reports/ui/VelocityReport';
import { ActivityReport } from '@/features/reports/ui/ActivityReport';
import { ChatSidebar }    from '@/features/chat/ui/ChatSidebar';

const TABS = ['Summary', 'Burndown', 'Velocity', 'Activity'] as const;
type Tab = typeof TABS[number];

export default function ReportsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();

  const rawTab = searchParams.get('tab') ?? '';
  const tab: Tab = TABS.find(t => t.toLowerCase() === rawTab.toLowerCase()) ?? 'Summary';

  const [chatOpen, setChatOpen] = useState(false);

  const setTab = (t: Tab) => {
    router.replace(`/app/projects/${projectId}/reports?tab=${t.toLowerCase()}`);
  };

  return (
    <div className="flex flex-1 overflow-hidden">
      <div className="flex-1 overflow-y-auto bg-[#F4F5F7]">
        <div className="px-8 pt-6 pb-2">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-[20px] font-semibold text-[#172B4D]">Reports</h1>
            <button
              onClick={() => setChatOpen(o => !o)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-[13px] font-medium transition-colors ${
                chatOpen
                  ? 'bg-[#5B6AF0] text-white hover:bg-[#4A59DF]'
                  : 'bg-white border border-[#DFE1E6] text-[#172B4D] hover:bg-[#F4F5F7]'
              }`}
            >
              <Bot size={14} />
              Ask AI
            </button>
          </div>
          <div className="flex border-b border-[#DFE1E6]">
            {TABS.map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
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
        </div>

        <div className="px-8 py-6">
          {tab === 'Summary'  && <SummaryReport  projectId={projectId} />}
          {tab === 'Burndown' && <BurndownReport projectId={projectId} />}
          {tab === 'Velocity' && <VelocityReport projectId={projectId} />}
          {tab === 'Activity' && <ActivityReport projectId={projectId} />}
        </div>
      </div>

      {chatOpen && (
        <ChatSidebar projectId={projectId} onClose={() => setChatOpen(false)} />
      )}
    </div>
  );
}
